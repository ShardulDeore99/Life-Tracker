import hashlib
import hmac
import json
import math
import secrets
from datetime import date, timedelta
from functools import wraps
from pathlib import Path

from django.db.models import Sum
from django.http import FileResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import (
    AuthSession,
    Goal,
    Habit,
    HabitCompletion,
    JournalEntry,
    LifeUser,
    Skill,
    SkillSession,
    SleepRecord,
    StudySession,
    WaterRecord,
    Workout,
)


BASE_DIR = Path(__file__).resolve().parent.parent


class ApiError(Exception):
    def __init__(self, message, status=400):
        self.message = message
        self.status = status


def api(*methods):
    def decorate(view):
        @csrf_exempt
        @require_http_methods(methods)
        @wraps(view)
        def wrapped(request, *args, **kwargs):
            try:
                return view(request, *args, **kwargs)
            except ApiError as exc:
                return JsonResponse({"detail": exc.message}, status=exc.status)

        return wrapped

    return decorate


def json_response(data, status=200):
    return JsonResponse(data, safe=not isinstance(data, list), status=status)


def payload_for(request):
    try:
        payload = json.loads(request.body or b"{}")
    except (UnicodeDecodeError, json.JSONDecodeError):
        raise ApiError("Request body must contain valid JSON")
    if not isinstance(payload, dict):
        raise ApiError("Request body must be a JSON object")
    return payload


def require_user(request):
    authorization = request.headers.get("Authorization", "")
    if not authorization.startswith("Bearer "):
        raise ApiError("Authentication required", 401)
    auth_session = (
        AuthSession.objects.select_related("user")
        .filter(token=authorization[7:])
        .first()
    )
    if auth_session is None:
        raise ApiError("Invalid session", 401)
    return auth_session.user


def hash_password(password):
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120000)
    return f"{salt}${digest.hex()}"


def verify_password(password, stored):
    try:
        salt, digest = stored.split("$", 1)
        candidate = hashlib.pbkdf2_hmac(
            "sha256", password.encode(), salt.encode(), 120000
        ).hex()
        return hmac.compare_digest(candidate, digest)
    except ValueError:
        return False


def number_value(value, label, default=None):
    if value is None or value == "":
        if default is not None:
            return default
        raise ApiError(f"{label} is required")
    try:
        result = float(value)
    except (TypeError, ValueError):
        raise ApiError(f"{label} must be a number")
    if not math.isfinite(result):
        raise ApiError(f"{label} must be a finite number")
    return result


def user_values(user):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "daily_sleep": user.daily_sleep,
        "daily_study": user.daily_study,
        "daily_water": user.daily_water,
    }


def model_values(model, user, order_by="-id"):
    return list(model.objects.filter(user=user).order_by(order_by).values())


@api("GET")
def index(request):
    return FileResponse(open(BASE_DIR / "static" / "index.html", "rb"))


@api("POST")
def register(request):
    payload = payload_for(request)
    name = str(payload.get("name") or "").strip()
    email = str(payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    if not name or "@" not in email or len(password) < 6:
        raise ApiError(
            "Enter a name, valid email, and password of at least 6 characters"
        )
    if LifeUser.objects.filter(email=email).exists():
        raise ApiError("An account with that email already exists", 409)
    user = LifeUser.objects.create(
        name=name,
        email=email,
        password_hash=hash_password(password),
    )
    token = secrets.token_urlsafe(32)
    AuthSession.objects.create(user=user, token=token)
    return json_response({"token": token, "name": name, "email": email})


@api("POST")
def login(request):
    payload = payload_for(request)
    email = str(payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    user = LifeUser.objects.filter(email=email).first()
    if user is None or not verify_password(password, user.password_hash):
        raise ApiError("Invalid email or password", 401)
    token = secrets.token_urlsafe(32)
    AuthSession.objects.create(user=user, token=token)
    return json_response({"token": token, "name": user.name, "email": user.email})


@api("GET")
def me(request):
    return json_response(user_values(require_user(request)))


@api("PUT")
def settings(request):
    user = require_user(request)
    payload = payload_for(request)
    user.name = str(payload.get("name", user.name)).strip()
    user.daily_sleep = number_value(
        payload.get("daily_sleep"), "Sleep target", user.daily_sleep
    )
    user.daily_study = number_value(
        payload.get("daily_study"), "Study target", user.daily_study
    )
    user.daily_water = number_value(
        payload.get("daily_water"), "Water target", user.daily_water
    )
    if min(user.daily_sleep, user.daily_study, user.daily_water) <= 0:
        raise ApiError("Daily targets must be greater than zero")
    user.save(
        update_fields=("name", "daily_sleep", "daily_study", "daily_water")
    )
    return json_response({"ok": True})


@api("POST")
def add_workout(request):
    user = require_user(request)
    payload = payload_for(request)
    if not payload.get("date") or not payload.get("workout_type"):
        raise ApiError("Date, workout type, and duration are required")
    duration = number_value(payload.get("duration"), "Duration")
    if duration <= 0:
        raise ApiError("Duration must be greater than zero")
    Workout.objects.create(
        user=user,
        date=payload["date"],
        workout_type=payload["workout_type"],
        duration=duration,
        exercise=payload.get("exercise") or None,
        sets=payload.get("sets") or None,
        reps=payload.get("reps") or None,
        weight=payload.get("weight") or None,
        distance=payload.get("distance") or None,
        calories=payload.get("calories") or None,
        body_weight=payload.get("body_weight") or None,
        notes=payload.get("notes") or None,
    )
    return json_response({"ok": True})


@api("GET")
def get_workouts(request):
    return json_response(model_values(Workout, require_user(request)))


@api("DELETE")
def delete_workout(request, record_id):
    Workout.objects.filter(id=record_id, user=require_user(request)).delete()
    return json_response({"ok": True})


@api("POST")
def add_sleep(request):
    user = require_user(request)
    payload = payload_for(request)
    required = ("date", "bedtime", "wake_time", "duration", "quality")
    if any(not payload.get(key) for key in required):
        raise ApiError("Complete all required sleep fields")
    duration = number_value(payload["duration"], "Duration")
    if duration <= 0 or duration > 24:
        raise ApiError("Sleep duration must be greater than 0 and no more than 24 hours")
    SleepRecord.objects.create(
        user=user,
        date=payload["date"],
        bedtime=payload["bedtime"],
        wake_time=payload["wake_time"],
        duration=duration,
        quality=payload["quality"],
        notes=payload.get("notes") or None,
    )
    return json_response({"ok": True})


@api("GET")
def get_sleep(request):
    return json_response(model_values(SleepRecord, require_user(request)))


@api("POST")
def add_study(request):
    user = require_user(request)
    payload = payload_for(request)
    if not payload.get("date") or not payload.get("subject"):
        raise ApiError("Date, subject, and duration are required")
    duration = number_value(payload.get("duration"), "Duration")
    if duration <= 0:
        raise ApiError("Duration must be greater than zero")
    StudySession.objects.create(
        user=user,
        date=payload["date"],
        subject=payload["subject"],
        duration=duration,
        study_type=payload.get("study_type") or None,
        topics=payload.get("topics") or None,
        notes=payload.get("notes") or None,
    )
    return json_response({"ok": True})


@api("GET")
def get_study(request):
    return json_response(model_values(StudySession, require_user(request)))


@api("POST")
def add_habit(request):
    user = require_user(request)
    payload = payload_for(request)
    if not payload.get("name"):
        raise ApiError("Habit name is required")
    Habit.objects.create(
        user=user,
        name=payload["name"],
        description=payload.get("description") or None,
        category=payload.get("category") or None,
        frequency=payload.get("frequency", "Daily"),
        target=payload.get("target", 1),
        start_date=payload.get("start_date") or date.today(),
        reminder=payload.get("reminder") or None,
        active=bool(payload.get("active", True)),
    )
    return json_response({"ok": True})


@api("GET")
def get_habits(request):
    user = require_user(request)
    habits = model_values(Habit, user)
    completions = list(
        HabitCompletion.objects.filter(user=user).values("habit_id", "date")
    )
    return json_response({"habits": habits, "completions": completions})


@api("POST")
def toggle_habit(request, habit_id):
    user = require_user(request)
    payload = payload_for(request)
    day = payload.get("date", date.today())
    if not Habit.objects.filter(id=habit_id, user=user).exists():
        raise ApiError("Habit not found", 404)
    completion = HabitCompletion.objects.filter(
        habit_id=habit_id, user=user, date=day
    ).first()
    if completion:
        completion.delete()
    else:
        HabitCompletion.objects.create(user=user, habit_id=habit_id, date=day)
    return json_response({"ok": True})


@api("POST")
def add_skill(request):
    user = require_user(request)
    payload = payload_for(request)
    if not payload.get("name"):
        raise ApiError("Skill name is required")
    Skill.objects.create(
        user=user,
        name=payload["name"],
        category=payload.get("category") or None,
        description=payload.get("description") or None,
        start_date=payload.get("start_date") or date.today(),
        target_hours=number_value(
            payload.get("target_hours"), "Target hours", 100
        ),
        proficiency=payload.get("proficiency", "Beginner"),
        goal=payload.get("goal") or None,
    )
    return json_response({"ok": True})


@api("GET")
def get_skills(request):
    user = require_user(request)
    skills = model_values(Skill, user)
    sessions = model_values(SkillSession, user, order_by="-date")
    return json_response({"skills": skills, "sessions": sessions})


@api("POST")
def add_skill_session(request):
    user = require_user(request)
    payload = payload_for(request)
    skill_id = payload.get("skill_id")
    if not skill_id:
        raise ApiError("Skill and duration are required")
    duration = number_value(payload.get("duration"), "Duration")
    if duration <= 0:
        raise ApiError("Duration must be greater than zero")
    if not Skill.objects.filter(id=skill_id, user=user).exists():
        raise ApiError("Skill not found", 404)
    SkillSession.objects.create(
        user=user,
        skill_id=skill_id,
        date=payload.get("date", date.today()),
        duration=duration,
        practiced=payload.get("practiced") or None,
        learned=payload.get("learned") or None,
        notes=payload.get("notes") or None,
        project=payload.get("project") or None,
    )
    return json_response({"ok": True})


@api("POST")
def add_water(request):
    user = require_user(request)
    payload = payload_for(request)
    amount = number_value(payload.get("amount"), "Water amount")
    if amount <= 0:
        raise ApiError("Water amount must be greater than zero")
    WaterRecord.objects.create(
        user=user,
        date=payload.get("date", date.today()),
        amount=amount,
    )
    return json_response({"ok": True})


@api("GET")
def get_water(request):
    return json_response(model_values(WaterRecord, require_user(request)))


@api("POST")
def add_goal(request):
    user = require_user(request)
    payload = payload_for(request)
    if not payload.get("title"):
        raise ApiError("Goal title is required")
    progress = int(number_value(payload.get("progress"), "Progress", 0))
    if not 0 <= progress <= 100:
        raise ApiError("Progress must be between 0 and 100")
    Goal.objects.create(
        user=user,
        title=payload["title"],
        description=payload.get("description") or None,
        category=payload.get("category") or None,
        start_date=payload.get("start_date") or date.today(),
        target_date=payload.get("target_date") or None,
        priority=payload.get("priority", "Medium"),
        progress=progress,
        status=payload.get("status", "Not started"),
    )
    return json_response({"ok": True})


@api("GET")
def get_goals(request):
    return json_response(model_values(Goal, require_user(request)))


@api("PUT")
def update_goal(request, goal_id):
    user = require_user(request)
    payload = payload_for(request)
    progress = int(number_value(payload.get("progress"), "Progress", 0))
    if not 0 <= progress <= 100:
        raise ApiError("Progress must be between 0 and 100")
    Goal.objects.filter(id=goal_id, user=user).update(
        progress=progress,
        status=payload.get("status", "Not started"),
    )
    return json_response({"ok": True})


@api("POST")
def save_journal(request):
    user = require_user(request)
    payload = payload_for(request)
    day = payload.get("date", date.today())
    defaults = {
        key: payload.get(key) or None
        for key in ("accomplished", "went_well", "improve", "learned", "focus", "notes")
    }
    entry = JournalEntry.objects.filter(user=user, date=day).first()
    if entry:
        for key, value in defaults.items():
            setattr(entry, key, value)
        entry.save(update_fields=tuple(defaults))
    else:
        JournalEntry.objects.create(user=user, date=day, **defaults)
    return json_response({"ok": True})


@api("GET")
def get_journal(request):
    return json_response(model_values(JournalEntry, require_user(request)))


def sum_for(model, field, user, day):
    return model.objects.filter(user=user, date=day).aggregate(total=Sum(field))["total"] or 0


@api("GET")
def dashboard(request):
    user = require_user(request)
    today = date.today()
    yesterday = today - timedelta(days=1)
    workouts = Workout.objects.filter(user=user)
    habits = Habit.objects.filter(user=user, active=True)
    completed_habits = HabitCompletion.objects.filter(user=user, date=today).count()
    weight = (
        workouts.filter(body_weight__isnull=False)
        .order_by("-date", "-id")
        .values_list("body_weight", flat=True)
        .first()
    )
    result = {
        "workout": sum_for(Workout, "duration", user, today),
        "sleep": sum_for(SleepRecord, "duration", user, today),
        "study": sum_for(StudySession, "duration", user, today),
        "water": sum_for(WaterRecord, "amount", user, today),
        "weight": weight,
        "habits": {"completed": completed_habits, "total": habits.count()},
        "workoutYesterday": sum_for(Workout, "duration", user, yesterday),
        "studyYesterday": sum_for(StudySession, "duration", user, yesterday),
        "waterYesterday": sum_for(WaterRecord, "amount", user, yesterday),
    }
    week = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        week.append(
            {
                "date": day.isoformat(),
                "workout": sum_for(Workout, "duration", user, day),
                "study": sum_for(StudySession, "duration", user, day),
                "water": sum_for(WaterRecord, "amount", user, day),
                "sleep": sum_for(SleepRecord, "duration", user, day),
            }
        )
    result["week"] = week
    return json_response(result)


@api("GET")
def export_data(request):
    user = require_user(request)
    tables = (
        Workout,
        SleepRecord,
        StudySession,
        Habit,
        HabitCompletion,
        Skill,
        SkillSession,
        WaterRecord,
        Goal,
        JournalEntry,
    )
    return json_response(
        {model._meta.db_table: model_values(model, user) for model in tables}
    )

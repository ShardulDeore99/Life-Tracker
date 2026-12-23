from django.http import HttpResponseNotAllowed
from django.urls import path
from django.views.decorators.csrf import csrf_exempt

from . import views


def by_method(**handlers):
    @csrf_exempt
    def dispatch(request, *args, **kwargs):
        handler = handlers.get(request.method)
        if handler is None:
            return HttpResponseNotAllowed(handlers)
        return handler(request, *args, **kwargs)

    return dispatch


urlpatterns = [
    path("", views.index, name="index"),
    path("api/auth/register", by_method(POST=views.register), name="register"),
    path("api/auth/login", by_method(POST=views.login), name="login"),
    path("api/me", views.me, name="me"),
    path("api/settings", views.settings, name="settings"),
    path(
        "api/workouts",
        by_method(GET=views.get_workouts, POST=views.add_workout),
        name="workouts",
    ),
    path("api/workouts/<int:record_id>", views.delete_workout, name="delete_workout"),
    path("api/sleep", by_method(GET=views.get_sleep, POST=views.add_sleep), name="sleep"),
    path("api/study", by_method(GET=views.get_study, POST=views.add_study), name="study"),
    path("api/habits", by_method(GET=views.get_habits, POST=views.add_habit), name="habits"),
    path("api/habits/<int:habit_id>/toggle", views.toggle_habit, name="toggle_habit"),
    path("api/skills", by_method(GET=views.get_skills, POST=views.add_skill), name="skills"),
    path("api/skill-sessions", views.add_skill_session, name="add_skill_session"),
    path("api/water", by_method(GET=views.get_water, POST=views.add_water), name="water"),
    path("api/goals", by_method(GET=views.get_goals, POST=views.add_goal), name="goals"),
    path("api/goals/<int:goal_id>", views.update_goal, name="update_goal"),
    path("api/journal", by_method(GET=views.get_journal, POST=views.save_journal), name="journal"),
    path("api/dashboard", views.dashboard, name="dashboard"),
    path("api/export", views.export_data, name="export_data"),
]

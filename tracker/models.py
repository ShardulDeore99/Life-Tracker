from django.db import models


class LegacyModel(models.Model):
    class Meta:
        abstract = True
        managed = False


class LifeUser(LegacyModel):
    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True, max_length=254)
    password_hash = models.CharField(max_length=255)
    daily_sleep = models.FloatField(default=8)
    daily_study = models.FloatField(default=3)
    daily_water = models.FloatField(default=2.5)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "users"
        managed = False


class AuthSession(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    token = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "sessions"
        managed = False


class Workout(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    date = models.DateField()
    workout_type = models.CharField(max_length=100)
    duration = models.IntegerField()
    exercise = models.CharField(max_length=255, null=True)
    sets = models.IntegerField(null=True)
    reps = models.IntegerField(null=True)
    weight = models.FloatField(null=True)
    distance = models.FloatField(null=True)
    calories = models.IntegerField(null=True)
    body_weight = models.FloatField(null=True)
    notes = models.TextField(null=True)

    class Meta:
        db_table = "workouts"
        managed = False


class SleepRecord(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    date = models.DateField()
    bedtime = models.TimeField()
    wake_time = models.TimeField()
    duration = models.FloatField()
    quality = models.CharField(max_length=50)
    notes = models.TextField(null=True)

    class Meta:
        db_table = "sleep_records"
        managed = False


class StudySession(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    date = models.DateField()
    subject = models.CharField(max_length=255)
    duration = models.FloatField()
    study_type = models.CharField(max_length=100, null=True)
    topics = models.TextField(null=True)
    notes = models.TextField(null=True)

    class Meta:
        db_table = "study_sessions"
        managed = False


class StudySubject(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    name = models.CharField(max_length=255, unique=True, null=True)
    color = models.CharField(max_length=20, default="#40986C")

    class Meta:
        db_table = "study_subjects"
        managed = False


class Habit(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    name = models.CharField(max_length=255)
    description = models.TextField(null=True)
    category = models.CharField(max_length=100, null=True)
    frequency = models.CharField(max_length=50, default="Daily")
    target = models.IntegerField(default=1)
    start_date = models.DateField(null=True)
    reminder = models.TimeField(null=True)
    active = models.BooleanField(default=True)

    class Meta:
        db_table = "habits"
        managed = False


class HabitCompletion(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    habit = models.ForeignKey(
        Habit, on_delete=models.DO_NOTHING, db_column="habit_id", db_constraint=False
    )
    date = models.DateField()

    class Meta:
        db_table = "habit_completions"
        managed = False
        unique_together = (("habit", "date"),)


class Skill(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=100, null=True)
    description = models.TextField(null=True)
    start_date = models.DateField(null=True)
    target_hours = models.FloatField(default=100)
    proficiency = models.CharField(max_length=50, default="Beginner")
    goal = models.TextField(null=True)

    class Meta:
        db_table = "skills"
        managed = False


class SkillSession(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    skill = models.ForeignKey(
        Skill, on_delete=models.DO_NOTHING, db_column="skill_id", db_constraint=False
    )
    date = models.DateField()
    duration = models.FloatField()
    practiced = models.TextField(null=True)
    learned = models.TextField(null=True)
    notes = models.TextField(null=True)
    project = models.CharField(max_length=255, null=True)

    class Meta:
        db_table = "skill_sessions"
        managed = False


class WaterRecord(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    date = models.DateField()
    amount = models.FloatField()

    class Meta:
        db_table = "water_records"
        managed = False


class Goal(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    title = models.CharField(max_length=255)
    description = models.TextField(null=True)
    category = models.CharField(max_length=100, null=True)
    start_date = models.DateField(null=True)
    target_date = models.DateField(null=True)
    priority = models.CharField(max_length=50, default="Medium")
    progress = models.IntegerField(default=0)
    status = models.CharField(max_length=50, default="Not started")

    class Meta:
        db_table = "goals"
        managed = False


class JournalEntry(LegacyModel):
    user = models.ForeignKey(
        LifeUser, on_delete=models.DO_NOTHING, db_column="user_id", db_constraint=False
    )
    date = models.DateField(unique=True)
    accomplished = models.TextField(null=True)
    went_well = models.TextField(null=True)
    improve = models.TextField(null=True)
    learned = models.TextField(null=True)
    focus = models.TextField(null=True)
    notes = models.TextField(null=True)

    class Meta:
        db_table = "journal_entries"
        managed = False

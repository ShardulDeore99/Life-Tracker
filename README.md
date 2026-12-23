# LifeTrack

LifeTrack is a local personal life-management application built with Django, SQLite, and a responsive vanilla JavaScript interface. The Django models use the existing SQLite schema so current account and tracking data stay in place.

## Run

```powershell
py -m pip install -r requirements.txt
py manage.py runserver 127.0.0.1:8000
```

Open http://127.0.0.1:8000.

## Features

- Secure email/password registration and login
- Workout, sleep, study, habits, skills, water, goals, calendar, and journal modules
- SQLite persistence
- Real dashboard and analytics calculations
- Responsive desktop/mobile layout
- Light/dark themes
- JSON and CSV data export

# LifeTrack

LifeTrack is a personal life-management app built with Django, SQLite, and a responsive vanilla JavaScript interface.

## Run locally

```powershell
py -m pip install -r requirements.txt
py manage.py runserver 127.0.0.1:8000
```

Open http://127.0.0.1:8000.

## Deploy free on Render

1. Push this project to a GitHub repository. Keep `lifetrack.db` private; it is local data and is excluded from Git.
2. Sign in to [Render](https://render.com/) and connect your GitHub account.
3. In Render, choose **New** → **Blueprint**, select this repository, and apply the `render.yaml` blueprint.
4. Wait for the first deploy, then open the `onrender.com` URL shown on the service page.

The free web service sleeps after 15 minutes without traffic and may take about a minute to wake. Its filesystem is temporary, so accounts and tracking records in SQLite can be lost when the service restarts or deploys. Use this free setup as a demo; do not store important personal data in it.

## Features
- Secure email/password registration and login
- Workout, sleep, study, habits, skills, water, goals, calendar, and journal modules
- SQLite persistence
- Real dashboard and analytics calculations
- Responsive desktop/mobile layout
- Light/dark themes
- JSON and CSV data export

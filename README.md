# LifeTrack

LifeTrack is a personal life-management app built with Django, SQLite, and a responsive vanilla JavaScript interface.

## Run locally

```powershell
py -m pip install -r requirements.txt
$env:DJANGO_DEBUG = "1"
py manage.py runserver 127.0.0.1:8000
```

Open http://127.0.0.1:8000.

## Free hosting on PythonAnywhere

PythonAnywhere's free Beginner account supports one web app on a `pythonanywhere.com` subdomain. Free accounts have restricted outbound internet and a daily CPU limit; see [PythonAnywhere's plan details](https://www.pythonanywhere.com/pricing/).

1. Create a free account at [PythonAnywhere](https://www.pythonanywhere.com/).
2. In a Bash console, clone this repository:

   ```bash
   git clone https://github.com/ShardulDeore99/Life-Tracker.git
   cd Life-Tracker
   ```

3. In the **Web** tab, add a web app using **Manual configuration** and note the Python version you select. In Bash, create a virtual environment using that same version, then install dependencies:

   ```bash
   mkvirtualenv --python=/usr/bin/python3.X lifetrack
   pip install -r requirements.txt
   ```

   Replace `3.X` with the selected Python version. Set `lifetrack` as the web app's virtualenv.

4. Create an empty database with the project schema:

   ```bash
   cd ~/Life-Tracker
   python manage.py init_lifetrack_db
   ```

   This only creates missing tables; it does not import the local `lifetrack.db` or any existing records. Keep the generated `lifetrack.db` in your home directory so it persists between app reloads.

5. In the Web tab, open the linked WSGI configuration file. Set its project path and environment before calling `get_wsgi_application()`:

   ```python
   import os
   import sys

   project_home = "/home/YOUR_USERNAME/Life-Tracker"
   if project_home not in sys.path:
       sys.path.insert(0, project_home)

   os.environ["DJANGO_SETTINGS_MODULE"] = "lifetrack.settings"
   os.environ["DJANGO_DEBUG"] = "0"
   os.environ["DJANGO_ALLOWED_HOSTS"] = "YOUR_USERNAME.pythonanywhere.com"
   os.environ["LIFETRACK_DB_PATH"] = project_home + "/lifetrack.db"
   os.environ["DJANGO_SECRET_KEY"] = "PASTE_A_GENERATED_SECRET_HERE"

   from django.core.wsgi import get_wsgi_application

   application = get_wsgi_application()
   ```

   Replace both username placeholders. Generate a secret in Bash with `python -c "import secrets; print(secrets.token_urlsafe(64))"` and paste the result into the WSGI file. Keep that value private.

6. In the Web tab's **Static files** section, add a mapping from URL `/static/` to `/home/YOUR_USERNAME/Life-Tracker/static`.
7. Save the WSGI file, reload the web app, and open `https://YOUR_USERNAME.pythonanywhere.com/`.

For code updates later, run `git pull` from `~/Life-Tracker` and reload the web app. Do not delete the `lifetrack.db` file when updating the code.

## Features

- Secure email/password registration and login
- Workout, sleep, study, habits, skills, water, goals, calendar, and journal modules
- SQLite persistence
- Real dashboard and analytics calculations
- Responsive desktop/mobile layout
- Light/dark themes
- JSON and CSV data export

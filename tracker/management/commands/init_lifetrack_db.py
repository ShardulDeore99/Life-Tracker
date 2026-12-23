from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import connections


class Command(BaseCommand):
    help = "Create missing LifeTrack tables in the configured database."

    def handle(self, *args, **options):
        connection = connections["default"]
        existing_tables = set(connection.introspection.table_names())
        models = list(apps.get_app_config("tracker").get_models())
        missing_models = [
            model for model in models if model._meta.db_table not in existing_tables
        ]

        if not missing_models:
            self.stdout.write("LifeTrack database tables already exist.")
            return

        with connection.schema_editor() as schema_editor:
            for model in missing_models:
                schema_editor.create_model(model)

        self.stdout.write(
            self.style.SUCCESS(
                f"Created {len(missing_models)} LifeTrack database table(s)."
            )
        )

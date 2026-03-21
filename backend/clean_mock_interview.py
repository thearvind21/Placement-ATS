import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.db import connection

with connection.cursor() as cursor:
    cursor.execute("DROP TABLE IF EXISTS mock_interview_interviewanswer")
    cursor.execute("DROP TABLE IF EXISTS mock_interview_interviewquestion")
    cursor.execute("DROP TABLE IF EXISTS mock_interview_mockinterviewsession")
    # Also delete from django_migrations to avoid confusion
    cursor.execute("DELETE FROM django_migrations WHERE app = 'mock_interview'")

print("Dropped mock_interview tables and migration history.")

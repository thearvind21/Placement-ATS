import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.conf import settings

print("--- ENVIRONMENT CHECK ---")
print("settings.GEMINI_API_KEY:", getattr(settings, 'GEMINI_API_KEY', 'NotFound'))
print("os.getenv('GEMINI_API_KEY'):", os.getenv('GEMINI_API_KEY'))

from mock_interview.services import evaluate_interview_answer

try:
    print("\nCalling evaluate_interview_answer...")
    res = evaluate_interview_answer("Test question", "Test answer", "technical", "Intermediate")
    print("Result:", res)
except Exception as e:
    print("Error:", e)

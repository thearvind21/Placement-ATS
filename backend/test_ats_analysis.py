import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from ats_engine.services import analyze_resume

jd = """
We are looking for a Python Developer with experience in FastAPI, Docker, and AWS.
Strong background in building scalable solutions. Highly qualified certifications a plus.
Ability to manage programs and vision execution.
"""

resume = """
John Doe. Python Developer with Docker container skills inside microservices layout.
Good team worker with experience resolving bottlenecks.
"""

print("Running analyze_resume...")
res = analyze_resume(resume, jd)
print("\n--- RESULT ---")
import json
print(json.dumps(res, indent=2))

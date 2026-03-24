import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from students.models import StudentProfile

User = get_user_model()

def create_user(username, email, password, role):
    user, created = User.objects.get_or_create(
        username=username,
        defaults={
            'email': email,
            'role': role,
            'is_staff': role == 'admin',
            'is_superuser': role == 'admin',
        }
    )
    if created:
        user.set_password(password)
        user.save()
        print(f"Created {role} user: {username} ({email})")
        if role == 'student':
            StudentProfile.objects.get_or_create(user=user)
    else:
        print(f"User {username} already exists.")

if __name__ == "__main__":
    # Create a default student
    create_user('student', 'student@university.edu', 'password123', 'student')
    
    # Create a default admin
    create_user('admin', 'admin@portal.com', 'admin123', 'admin')

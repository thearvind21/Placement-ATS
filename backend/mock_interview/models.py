from django.db import models
from django.conf import settings
from jobs.models import Job

class MockInterviewSession(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    role_selected = models.CharField(max_length=255)
    difficulty = models.CharField(max_length=50, default='Medium')
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    overall_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)

class InterviewQuestion(models.Model):
    session = models.ForeignKey(MockInterviewSession, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    question_type = models.CharField(max_length=100, default='Technical')
    difficulty = models.CharField(max_length=50, default='Medium')

class InterviewAnswer(models.Model):
    session = models.ForeignKey(MockInterviewSession, on_delete=models.CASCADE, related_name='answers')
    question = models.OneToOneField(InterviewQuestion, on_delete=models.CASCADE, related_name='answer')
    user_answer = models.TextField()
    ai_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    ai_feedback = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

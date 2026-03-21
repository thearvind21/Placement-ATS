from django.contrib import admin
from .models import MockInterviewSession, InterviewQuestion, InterviewAnswer

admin.site.register(MockInterviewSession)
admin.site.register(InterviewQuestion)
admin.site.register(InterviewAnswer)

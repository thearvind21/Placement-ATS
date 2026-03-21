from django.urls import path
from .views import StartInterviewView, InterviewQuestionsView, SubmitAnswerView, InterviewResultsView, InterviewHistoryView

urlpatterns = [
    path('start/', StartInterviewView.as_view(), name='interview-start'),
    path('history/', InterviewHistoryView.as_view(), name='interview-history'),
    path('questions/<int:session_id>/', InterviewQuestionsView.as_view(), name='interview-questions'),
    path('submit/', SubmitAnswerView.as_view(), name='interview-submit'),
    path('results/<int:session_id>/', InterviewResultsView.as_view(), name='interview-results'),
]

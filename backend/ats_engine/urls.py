from django.urls import path
from .views import ATSAnalyzeView, ATSHistoryView

urlpatterns = [
    path('analyze/', ATSAnalyzeView.as_view(), name='ats-analyze'),
    path('history/', ATSHistoryView.as_view(), name='ats-history'),
]

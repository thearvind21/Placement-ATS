from django.urls import path
from .views import (
    AdminDashboardView, AdminStudentsView, AdminStudentUpdateView,
    AdminJobsView, AdminJobDetailView,
    AdminApplicationsView, AdminApplicationUpdateView,
    AdminAnalyticsView, AdminInterviewsView, AdminSettingsView, AdminChartsView
)

urlpatterns = [
    path('dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('students/', AdminStudentsView.as_view(), name='admin-students'),
    path('student/<int:pk>/', AdminStudentUpdateView.as_view(), name='admin-student-detail'),
    path('jobs/', AdminJobsView.as_view(), name='admin-jobs'),
    path('jobs/<int:pk>/', AdminJobDetailView.as_view(), name='admin-job-detail'),
    path('applications/', AdminApplicationsView.as_view(), name='admin-applications'),
    path('applications/<int:pk>/', AdminApplicationUpdateView.as_view(), name='admin-application-update'),
    path('analytics/', AdminAnalyticsView.as_view(), name='admin-analytics'),
    path('interviews/', AdminInterviewsView.as_view(), name='admin-interviews'),
    path('settings/', AdminSettingsView.as_view(), name='admin-settings'),
    path('charts/', AdminChartsView.as_view(), name='admin-charts'),
]

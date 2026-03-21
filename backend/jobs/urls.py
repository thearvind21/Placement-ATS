from django.urls import path
from .views import JobListView, JobApplyView

urlpatterns = [
    path('', JobListView.as_view(), name='job-list'),
    path('apply/', JobApplyView.as_view(), name='job-apply'),
    path('<int:job_id>/apply/', JobApplyView.as_view(), name='job-apply-id'),
]

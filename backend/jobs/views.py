from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Job, JobApplication
from .serializers import JobSerializer, JobApplicationSerializer

class JobListView(generics.ListAPIView):
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Job.objects.filter(is_active=True).order_by('-posted_at')
        q = self.request.query_params.get('q', None)
        if q:
            queryset = queryset.filter(
                Q(title__icontains=q) |
                Q(company_name__icontains=q) |
                Q(description__icontains=q) |
                Q(requirements__icontains=q)
            )
        return queryset

class JobApplyView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, job_id=None):
        # Support both path param (/jobs/{id}/apply/) and body param
        if not job_id:
            job_id = request.data.get('job_id')
        try:
            job = Job.objects.get(id=job_id, is_active=True)
            application, created = JobApplication.objects.get_or_create(
                job=job,
                student=request.user,
            )
            if not created:
                return Response({"detail": "You have already applied to this job."}, status=status.HTTP_400_BAD_REQUEST)

            # Save optional fields if available
            if 'cover_letter' in request.data:
                application.cover_letter = request.data.get('cover_letter', '')
            if 'resume' in request.FILES:
                application.resume = request.FILES['resume']
            application.save()

            return Response({"message": "Application submitted successfully"}, status=status.HTTP_201_CREATED)
        except Job.DoesNotExist:
            return Response({"error": "Job not found"}, status=status.HTTP_404_NOT_FOUND)

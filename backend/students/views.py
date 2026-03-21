from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import StudentProfile
from .serializers import StudentProfileSerializer
from jobs.models import JobApplication

class StudentProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = StudentProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, created = StudentProfile.objects.get_or_create(user=self.request.user)
        return profile

class StudentDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        applications = JobApplication.objects.filter(student=user)
        total_applications = applications.count()
        shortlisted = applications.filter(status='Shortlisted').count()
        interviews = applications.filter(status='Interview').count()
        accepted = applications.filter(status='Accepted').count()
        
        success_rate = 0
        if total_applications > 0:
            success_rate = round((accepted / total_applications) * 100, 1)

        recent_applications = []
        for app in applications.order_by('-applied_at')[:4]:
            recent_applications.append({
                "company": "Company", # Placeholder until Job model has company name
                "role": app.job.title,
                "date": app.applied_at.strftime("%b %d"),
                "status": app.status
            })

        return Response({
            "total_applications": total_applications,
            "shortlisted": shortlisted,
            "interviews": interviews,
            "success_rate": success_rate,
            "recent_applications": recent_applications
        })

class StudentApplicationsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        applications = JobApplication.objects.filter(student=request.user)
        from jobs.serializers import JobApplicationSerializer
        return Response(JobApplicationSerializer(applications, many=True).data)

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from jobs.models import Job, JobApplication
from jobs.serializers import JobSerializer, JobApplicationSerializer
from accounts.serializers import UserSerializer

User = get_user_model()


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')


class AdminDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get(self, request):
        students_count = User.objects.filter(role='student').count()
        jobs_count = Job.objects.filter(is_active=True).count()
        applications_count = JobApplication.objects.count()
        placed_count = JobApplication.objects.filter(status='Accepted').count()
        shortlisted_count = JobApplication.objects.filter(status='Shortlisted').count()
        interview_count = JobApplication.objects.filter(status='Interview').count()

        return Response({
            "total_students": students_count,
            "total_jobs": jobs_count,
            "total_applications": applications_count,
            "placed_students": placed_count,
            "shortlisted": shortlisted_count,
            "interviews": interview_count,
        })


class AdminStudentsView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get_queryset(self):
        qs = User.objects.filter(role='student').order_by('-date_joined')
        q = self.request.query_params.get('q', '')
        if q:
            qs = qs.filter(Q(first_name__icontains=q) | Q(last_name__icontains=q) | Q(email__icontains=q))
        return qs


class AdminStudentUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def patch(self, request, pk):
        try:
            student = User.objects.get(id=pk, role='student')
            for field in ['first_name', 'last_name', 'email']:
                if field in request.data:
                    setattr(student, field, request.data[field])
            student.save()
            return Response(UserSerializer(student).data)
        except User.DoesNotExist:
            return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, pk):
        try:
            student = User.objects.get(id=pk, role='student')
            student.delete()
            return Response({"message": "Student deleted"}, status=status.HTTP_204_NO_CONTENT)
        except User.DoesNotExist:
            return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)


class AdminJobsView(generics.ListCreateAPIView):
    queryset = Job.objects.all().order_by('-posted_at')
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]


class AdminJobDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]


class AdminApplicationsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get(self, request):
        apps = JobApplication.objects.select_related('job', 'student').order_by('-applied_at')
        q = request.query_params.get('q', '')
        status_filter = request.query_params.get('status', '')
        if q:
            apps = apps.filter(
                Q(student__first_name__icontains=q) | Q(student__last_name__icontains=q) |
                Q(student__email__icontains=q) | Q(job__title__icontains=q)
            )
        if status_filter:
            apps = apps.filter(status=status_filter)

        data = [{
            "id": a.id,
            "student_name": f"{a.student.first_name} {a.student.last_name}".strip() or a.student.username,
            "student_email": a.student.email,
            "job_title": a.job.title,
            "status": a.status,
            "applied_at": a.applied_at.strftime("%d %b %Y"),
        } for a in apps]
        return Response(data)


from rest_framework.parsers import MultiPartParser, FormParser

class AdminApplicationUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    parser_classes = [MultiPartParser, FormParser]

    def patch(self, request, pk):
        try:
            app = JobApplication.objects.get(id=pk)
            
            # Handle Status Change
            new_status = request.data.get('status')
            if new_status:
                if new_status not in dict(JobApplication.STATUS_CHOICES):
                    return Response({"error": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)
                app.status = new_status
            
            # Handle Offer Letter Upload
            if 'offer_letter' in request.FILES:
                app.offer_letter = request.FILES['offer_letter']
            
            app.save()
            
            # Return full serialized data to keep UI in sync
            return Response(JobApplicationSerializer(app, context={'request': request}).data)
        except JobApplication.DoesNotExist:
            return Response({"error": "Application not found"}, status=status.HTTP_404_NOT_FOUND)


class AdminAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get(self, request):
        from django.utils import timezone
        from datetime import timedelta
        now = timezone.now()
        week_ago = now - timedelta(days=7)

        total_students = User.objects.filter(role='student').count()
        total_apps = JobApplication.objects.count()
        apps_this_week = JobApplication.objects.filter(applied_at__gte=week_ago).count()
        jobs_this_week = Job.objects.filter(posted_at__gte=week_ago).count()
        placed = JobApplication.objects.filter(status='Accepted').count()
        placement_rate = round((placed / total_students * 100), 1) if total_students > 0 else 0

        status_breakdown = list(
            JobApplication.objects.values('status').annotate(count=Count('id'))
        )

        return Response({
            "total_students": total_students,
            "total_applications": total_apps,
            "applications_this_week": apps_this_week,
            "jobs_posted_this_week": jobs_this_week,
            "placed_students": placed,
            "placement_rate": placement_rate,
            "status_breakdown": status_breakdown,
        })


class AdminInterviewsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get(self, request):
        try:
            from mock_interview.models import MockInterviewSession
            from django.db.models import Avg
            completed_sessions = MockInterviewSession.objects.filter(completed_at__isnull=False)
            total_interviews = completed_sessions.count()
            avg_score = completed_sessions.aggregate(Avg('overall_score'))['overall_score__avg']
            top_sessions = completed_sessions.order_by('-overall_score')[:5]
            top_students = [{"name": s.student.username, "score": s.overall_score} for s in top_sessions]
            return Response({
                "total_interviews": total_interviews,
                "average_score": round(avg_score, 2) if avg_score else 0.0,
                "top_performing_students": top_students,
            })
        except Exception:
            return Response({"total_interviews": 0, "average_score": 0, "top_performing_students": []})


class AdminSettingsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get(self, request):
        user = request.user
        return Response({
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "username": user.username,
        })

    def patch(self, request):
        user = request.user
        for field in ['first_name', 'last_name', 'email']:
            if field in request.data:
                setattr(user, field, request.data[field])
        if 'password' in request.data and request.data['password']:
            user.set_password(request.data['password'])
        user.save()
        return Response({"detail": "Settings saved."})


class AdminChartsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get(self, request):
        from django.utils import timezone
        from datetime import timedelta

        # ── Top recruiting companies (by accepted applications) ──
        company_hires = (
            JobApplication.objects
            .filter(status='Accepted')
            .values('job__company_name')
            .annotate(value=Count('id'))
            .order_by('-value')[:8]
        )
        colors = ['#4f46e5', '#7c3aed', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6']
        recruiter_data = [
            {
                "name": r['job__company_name'] or 'Unknown',
                "value": r['value'],
                "color": colors[i % len(colors)]
            }
            for i, r in enumerate(company_hires)
        ]

        # ── Recent activities (last 10 applications) ──
        recent_apps = (
            JobApplication.objects
            .select_related('student', 'job')
            .order_by('-applied_at')[:10]
        )
        activity_types = {
            'Applied': 'applied',
            'Shortlisted': 'shortlisted',
            'Interview': 'interview',
            'Accepted': 'accepted',
            'Rejected': 'rejected',
        }
        recent_activities = []
        for app in recent_apps:
            name = (
                f"{app.student.first_name} {app.student.last_name}".strip()
                or app.student.username
            )
            status = app.status
            diff = timezone.now() - app.applied_at
            mins = int(diff.total_seconds() / 60)
            if mins < 60:
                time_str = f"{mins}m ago"
            elif mins < 1440:
                time_str = f"{mins // 60}h ago"
            else:
                time_str = f"{mins // 1440}d ago"

            if status == 'Applied':
                text = f"{name} applied for {app.job.title} at {app.job.company_name or 'a company'}"
                atype = 'applied'
            elif status == 'Accepted':
                text = f"{name} placed at {app.job.company_name or app.job.title}"
                atype = 'accepted'
            elif status == 'Interview':
                text = f"{name} scheduled for interview at {app.job.company_name or app.job.title}"
                atype = 'interview'
            elif status == 'Rejected':
                text = f"{name}'s application rejected at {app.job.company_name or app.job.title}"
                atype = 'rejected'
            else:
                text = f"{name} shortlisted for {app.job.title}"
                atype = 'shortlisted'

            recent_activities.append({"text": text, "time": time_str, "type": atype})

        return Response({
            "recruiter_data": recruiter_data,
            "recent_activities": recent_activities,
        })


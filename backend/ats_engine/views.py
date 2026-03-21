from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import ATSResult
from .serializers import ATSResultSerializer
from .services import analyze_resume, extract_text_from_pdf, extract_text_from_docx
from resume_builder.models import Resume
from jobs.models import Job
import os
import logging

logger = logging.getLogger(__name__)

class ATSAnalyzeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        resume_id = request.data.get('resume_id')
        job_id = request.data.get('job_id')
        job_description = request.data.get('job_description', '')

        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
            resume_text = ""
            
            if resume.file:
                ext = os.path.splitext(resume.file.name)[1].lower()
                if ext == '.pdf':
                    resume_text = extract_text_from_pdf(resume.file.path)
                elif ext in ['.doc', '.docx']:
                    resume_text = extract_text_from_docx(resume.file.path)
            else:
                return Response({"error": "Resume has no file attached to extract text from"}, status=status.HTTP_400_BAD_REQUEST)
            
            if not resume_text:
                return Response({"error": "Could not extract text from resume"}, status=status.HTTP_400_BAD_REQUEST)

            if len(resume_text.strip()) < 50:
                return Response(
                    {"error": "Resume text is too short or could not be read. "
                              "Please upload a text-based PDF or DOCX (not a scanned image)."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            logger.info(f"ATS request: resume_id={resume_id}, job_id={job_id}")
            logger.info(f"Extracted resume text length: {len(resume_text)} chars")

            job = None
            if job_id:
                try:
                    job = Job.objects.get(id=job_id)
                    job_description = job.description + " " + job.requirements
                except Job.DoesNotExist:
                    pass
            
            if not job_description:
                return Response({"error": "Job description is required"}, status=status.HTTP_400_BAD_REQUEST)

            logger.info(f"Job description length: {len(job_description)} chars")

            analysis = analyze_resume(resume_text, job_description)

            logger.info(f"ATS analysis result: score={analysis['score']}, "
                        f"verdict={analysis.get('verdict')}, "
                        f"missing_keywords={analysis['missing_keywords']}")

            ats_result = ATSResult.objects.create(
                resume=resume,
                job=job,
                score=analysis['score'],
                missing_keywords=analysis['missing_keywords'],
                suggestions=analysis['suggestions'],
                verdict=analysis.get('verdict', '')
            )

            return Response(ATSResultSerializer(ats_result).data, status=status.HTTP_201_CREATED)

        except Resume.DoesNotExist:
            return Response({"error": "Resume not found"}, status=status.HTTP_404_NOT_FOUND)

class ATSHistoryView(generics.ListAPIView):
    serializer_class = ATSResultSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ATSResult.objects.filter(resume__user=self.request.user).order_by('-analyzed_at')

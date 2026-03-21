from django.db import models
from resume_builder.models import Resume
from jobs.models import Job

class ATSResult(models.Model):
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE)
    job = models.ForeignKey(Job, on_delete=models.CASCADE, null=True, blank=True)
    score = models.DecimalField(max_digits=5, decimal_places=2)
    missing_keywords = models.JSONField(default=list)
    suggestions = models.TextField(blank=True, null=True)
    verdict = models.CharField(max_length=100, blank=True, default='')
    analyzed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ATS Score: {self.score}% for {self.resume.title}"

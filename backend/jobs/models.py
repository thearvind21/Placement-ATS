from django.db import models
from django.conf import settings

class Job(models.Model):
    title = models.CharField(max_length=255)
    company_name = models.CharField(max_length=255, blank=True, default='')
    company_logo = models.ImageField(upload_to='company_logos/', blank=True, null=True)
    description = models.TextField()
    requirements = models.TextField()
    location = models.CharField(max_length=255)
    salary = models.CharField(max_length=100, blank=True, null=True)
    posted_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title

class JobApplication(models.Model):
    STATUS_CHOICES = (
        ('Applied', 'Applied'),
        ('Screening', 'Screening'),
        ('Interview', 'Interview'),
        ('Rejected', 'Rejected'),
        ('Offer', 'Offer'),
    )
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='applications')
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='job_applications')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Applied')
    applied_at = models.DateTimeField(auto_now_add=True)
    cover_letter = models.TextField(blank=True, null=True)
    resume = models.FileField(upload_to='resumes/', blank=True, null=True)
    offer_letter = models.FileField(upload_to='offer_letters/', blank=True, null=True)

    class Meta:
        unique_together = ('job', 'student')

    def __str__(self):
        return f"{self.student.username} applied to {self.job.title}"

from django.db import models
from django.conf import settings

class RecruiterProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='recruiter_profile')
    company_name = models.CharField(max_length=255)
    company_website = models.URLField(blank=True, null=True)
    position = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.user.username} - {self.company_name}"

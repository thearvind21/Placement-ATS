from django.db.models.signals import post_save
from django.dispatch import receiver
from jobs.models import JobApplication
from .models import Notification

@receiver(post_save, sender=JobApplication)
def create_application_notification(sender, instance, created, **kwargs):
    if created:
        # Initial application notification
        Notification.objects.create(
            user=instance.student,
            message=f"You have successfully applied for {instance.job.title} at {instance.job.company_name or 'a company'}.",
            type='info'
        )
    else:
        # Status change or update
        # We can track previous status if needed, but for now simple message
        message = f"Your application for {instance.job.title} has been updated to: {instance.status}."
        
        # Check if offer letter was just added
        if instance.status == 'Offer' and instance.offer_letter:
            message = f"Congratulations! You've received an offer letter for {instance.job.title}. Download it now from your dashboard."
            n_type = 'success'
        elif instance.status == 'Rejected':
            n_type = 'error'
        elif instance.status == 'Interview':
            n_type = 'warning'
        else:
            n_type = 'info'

        # Avoid duplicate notifications if nothing meaningful changed? 
        # For simplicity, we create one for each save if status changed.
        # In a real app, we'd check instance._original_status
        Notification.objects.create(
            user=instance.student,
            message=message,
            type=n_type
        )

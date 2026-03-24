from rest_framework import serializers
from .models import Job, JobApplication

class JobSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = '__all__'
        read_only_fields = ('posted_at',)

class JobApplicationSerializer(serializers.ModelSerializer):
    job_details = JobSerializer(source='job', read_only=True)
    offer_letter = serializers.SerializerMethodField()

    class Meta:
        model = JobApplication
        fields = '__all__'
        read_only_fields = ('student', 'applied_at', 'status')

    def get_offer_letter(self, obj):
        request = self.context.get('request')
        if obj.offer_letter:
            if request:
                return request.build_absolute_uri(obj.offer_letter.url)
            return obj.offer_letter.url
        return None

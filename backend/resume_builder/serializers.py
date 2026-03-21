from rest_framework import serializers
from .models import Resume, ResumeSection

class ResumeSectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeSection
        fields = '__all__'

class ResumeSerializer(serializers.ModelSerializer):
    sections = ResumeSectionSerializer(many=True, read_only=True)
    class Meta:
        model = Resume
        fields = '__all__'
        read_only_fields = ('user',)

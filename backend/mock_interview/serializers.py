from rest_framework import serializers
from .models import MockInterviewSession, InterviewQuestion, InterviewAnswer

class InterviewAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = InterviewAnswer
        fields = '__all__'

class InterviewQuestionSerializer(serializers.ModelSerializer):
    answer = InterviewAnswerSerializer(read_only=True)
    class Meta:
        model = InterviewQuestion
        fields = '__all__'

class MockInterviewSessionSerializer(serializers.ModelSerializer):
    questions = InterviewQuestionSerializer(many=True, read_only=True)
    class Meta:
        model = MockInterviewSession
        fields = '__all__'

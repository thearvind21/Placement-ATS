from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import MockInterviewSession, InterviewQuestion, InterviewAnswer
from .serializers import MockInterviewSessionSerializer, InterviewQuestionSerializer
from .services import generate_interview_questions, evaluate_interview_answer
from django.utils import timezone

class StartInterviewView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        role = request.data.get('role', 'Frontend Developer')
        difficulty = request.data.get('difficulty', 'Medium')
        
        # 1. Start Session
        session = MockInterviewSession.objects.create(
            student=request.user,
            role_selected=role,
            difficulty=difficulty
        )

        # 2. Generate exactly 3 questions
        ai_questions = generate_interview_questions(role, difficulty, num_questions=3)

        for q in ai_questions:
            InterviewQuestion.objects.create(
                session=session,
                question_text=q.get('text', 'Generic question'),
                question_type=q.get('type', 'Technical'),
                difficulty=q.get('difficulty', difficulty)
            )

        return Response({
            "session_id": session.id,
            "role": role,
            "difficulty": difficulty
        }, status=status.HTTP_201_CREATED)

class InterviewQuestionsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, session_id):
        session = get_object_or_404(MockInterviewSession, id=session_id, student=request.user)
        questions = InterviewQuestion.objects.filter(session=session)
        serializer = InterviewQuestionSerializer(questions, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class SubmitAnswerView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        session_id = request.data.get('session_id')
        question_id = request.data.get('question_id')
        answer_text = request.data.get('answer', '')

        question = get_object_or_404(InterviewQuestion, id=question_id, session__id=session_id, session__student=request.user)

        # 1. Evaluate using AI
        evaluation = evaluate_interview_answer(
            question_text=question.question_text,
            answer_text=answer_text,
            role=question.session.role_selected,
            difficulty=question.session.difficulty
        )

        # 2. Save Answer
        answer, _ = InterviewAnswer.objects.update_or_create(
            question=question,
            defaults={
                'session': question.session,
                'user_answer': answer_text,
                'ai_score': evaluation.get('score', 0),
                'ai_feedback': evaluation.get('feedback', '') + '\nSuggestion: ' + evaluation.get('suggestions', '')
            }
        )

        # 3. Check if completed
        all_answers = InterviewAnswer.objects.filter(session=question.session)
        total_questions = question.session.questions.count()

        if all_answers.count() == total_questions:
            question.session.completed_at = timezone.now()
            question.session.overall_score = sum([a.ai_score for a in all_answers if a.ai_score]) / total_questions
            question.session.save()

        return Response({
            "score": answer.ai_score,
            "feedback": answer.ai_feedback
        }, status=status.HTTP_200_OK)

class InterviewResultsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, session_id):
        session = get_object_or_404(MockInterviewSession, id=session_id, student=request.user)
        answers = InterviewAnswer.objects.filter(session=session)
        
        # Format explicitly like specified
        strengths = []
        improvements = []

        for ans in answers:
            if ans.ai_score and ans.ai_score > 7:
                strengths.append(ans.ai_feedback.split('\n')[0])
            else:
                improvements.append(ans.ai_feedback.split('\n')[0])

        return Response({
            "overall_score": session.overall_score,
            "strengths": strengths,
            "improvements": improvements
        }, status=status.HTTP_200_OK)

class InterviewHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        sessions = MockInterviewSession.objects.filter(student=request.user, completed_at__isnull=False).order_by('-started_at')
        serializer = MockInterviewSessionSerializer(sessions, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

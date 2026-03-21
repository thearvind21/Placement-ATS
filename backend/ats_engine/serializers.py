from rest_framework import serializers
from .models import ATSResult

class ATSResultSerializer(serializers.ModelSerializer):
    suggestions = serializers.SerializerMethodField()

    class Meta:
        model = ATSResult
        fields = [
            'id', 'resume', 'job', 'score', 
            'missing_keywords', 'suggestions', 
            'verdict', 
            'analyzed_at'
        ]

    def get_suggestions(self, obj):
        if not obj.suggestions:
            return []
        import json
        try:
            # Handle list strings stored as str([]) with single quotes
            cleaned = obj.suggestions.replace("'", '"')
            parsed = json.loads(cleaned)
            if isinstance(parsed, list):
                return parsed
        except Exception:
            pass
        return [obj.suggestions] if obj.suggestions else []

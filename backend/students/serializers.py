from rest_framework import serializers
from .models import StudentProfile
from accounts.serializers import UserSerializer

class StudentProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    profile_completion = serializers.SerializerMethodField()

    class Meta:
        model = StudentProfile
        fields = '__all__'

    def get_profile_completion(self, obj):
        total = 0
        filled = 0
        
        # Define fields and their weights (total weight = 100)
        checks = [
            (obj.user.first_name, 10),
            (obj.headline, 10),
            (obj.location, 5),
            (obj.about, 15),
            (isinstance(obj.education, list) and len(obj.education) > 0, 15),
            (isinstance(obj.skills, list) and len(obj.skills) > 0, 15),
            (isinstance(obj.experience, list) and len(obj.experience) > 0, 10),
            (isinstance(obj.projects, list) and len(obj.projects) > 0, 10),
            (obj.profile_picture, 5),
            (isinstance(obj.achievements, list) and len(obj.achievements) > 0, 5),
        ]
        
        for val, weight in checks:
            total += weight
            if val:
                filled += weight
                
        return int((filled / total) * 100) if total > 0 else 0

    def to_internal_value(self, data):
        # If profile_picture is a string (URL from frontend), remove it.
        # We only want to process it if it's a file (from Multipart upload).
        if 'profile_picture' in data and isinstance(data['profile_picture'], str):
            data = data.copy()
            data.pop('profile_picture')
        return super().to_internal_value(data)


    def update(self, instance, validated_data):
        request_data = self.context.get('request').data
        user = instance.user
        
        updated = False
        if 'first_name' in request_data:
            user.first_name = request_data['first_name']
            updated = True
        if 'last_name' in request_data:
            user.last_name = request_data['last_name']
            updated = True
        if 'email' in request_data:
            user.email = request_data['email']
            updated = True
            
        if updated:
            user.save()
            
        # Defensive: If profile_picture is a string in validated_data, it's likely a legacy URL from a JSON PATCH.
        # DRF's ImageField usually handles this, but let's be safe.
        if 'profile_picture' in validated_data and isinstance(validated_data['profile_picture'], str):
             validated_data.pop('profile_picture')

        return super().update(instance, validated_data)

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        request = self.context.get('request')
        
        # Add flattened user fields to the top level
        ret['username'] = instance.user.username
        ret['first_name'] = instance.user.first_name
        ret['last_name'] = instance.user.last_name
        ret['email'] = instance.user.email
        
        # Ensure profile_image is a full URL
        if instance.profile_picture:
            ret['profile_image'] = request.build_absolute_uri(instance.profile_picture.url) if request else instance.profile_picture.url
        else:
            ret['profile_image'] = None
            
        return ret


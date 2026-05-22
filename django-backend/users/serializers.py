"""
Serializers for User authentication and registration.
"""
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User


class UserSerializer(serializers.ModelSerializer):
    """Serializer for user profile data."""
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'age', 'education_level',
            'location_type', 'digital_literacy', 'is_admin',
            'anonymized_id', 'participant_group', 'created_at'
        ]
        read_only_fields = ['id', 'anonymized_id', 'is_admin', 'created_at']


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""
    
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True, 
        required=True,
        style={'input_type': 'password'}
    )
    informed_consent = serializers.BooleanField(required=True)
    
    class Meta:
        model = User
        fields = [
            'email', 'password', 'password_confirm', 'full_name',
            'age', 'education_level', 'location_type', 
            'digital_literacy', 'informed_consent'
        ]
    
    def validate(self, attrs):
        """Validate registration data."""
        # Check passwords match
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                'password_confirm': 'Passwords do not match.'
            })
        
        # Check informed consent
        if not attrs.get('informed_consent'):
            raise serializers.ValidationError({
                'informed_consent': 'You must provide informed consent to participate in this study.'
            })
        
        # Validate age
        age = attrs.get('age')
        if age and age < 18:
            raise serializers.ValidationError({
                'age': 'You must be at least 18 years old to participate.'
            })
        
        # Validate digital literacy range
        digital_literacy = attrs.get('digital_literacy', 3)
        if digital_literacy < 1 or digital_literacy > 5:
            raise serializers.ValidationError({
                'digital_literacy': 'Digital literacy must be between 1 and 5.'
            })
        
        return attrs
    
    def create(self, validated_data):
        """Create and return a new user."""
        # Remove password_confirm as it's not a model field
        validated_data.pop('password_confirm')
        
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            full_name=validated_data['full_name'],
            age=validated_data.get('age'),
            education_level=validated_data.get('education_level', 'undergraduate'),
            location_type=validated_data.get('location_type', 'urban'),
            digital_literacy=validated_data.get('digital_literacy', 3),
            informed_consent=validated_data.get('informed_consent', False),
        )
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for user login."""
    
    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True, 
        write_only=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        """Validate login credentials."""
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            user = authenticate(
                request=self.context.get('request'),
                email=email,
                password=password
            )
            
            if not user:
                raise serializers.ValidationError(
                    'Invalid email or password.',
                    code='authentication'
                )
            
            if not user.is_active:
                raise serializers.ValidationError(
                    'User account is disabled.',
                    code='authentication'
                )
            
            attrs['user'] = user
        else:
            raise serializers.ValidationError(
                'Must include "email" and "password".',
                code='authentication'
            )
        
        return attrs


class LogoutSerializer(serializers.Serializer):
    """Serializer for logout (token blacklist)."""
    
    refresh = serializers.CharField(required=True)

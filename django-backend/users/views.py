"""
Views for User authentication endpoints.
"""
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.exceptions import TokenError

from .serializers import (
    RegisterSerializer, 
    LoginSerializer, 
    LogoutSerializer,
    UserSerializer
)


class RegisterView(APIView):
    """
    POST /api/auth/register/
    Register a new user for the research study.
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        
        if serializer.is_valid():
            user = serializer.save()
            
            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'message': 'Registration successful',
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """
    POST /api/auth/login/
    Authenticate user and return JWT tokens.
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            user = serializer.validated_data['user']
            
            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'message': 'Login successful',
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    """
    POST /api/auth/logout/
    Logout user by blacklisting the refresh token.
    """
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        
        if serializer.is_valid():
            try:
                refresh_token = serializer.validated_data['refresh']
                token = RefreshToken(refresh_token)
                token.blacklist()
                
                return Response({
                    'message': 'Logout successful'
                }, status=status.HTTP_200_OK)
            
            except TokenError:
                return Response({
                    'detail': 'Invalid or expired token'
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CurrentUserView(APIView):
    """
    GET /api/auth/me/
    Get the current authenticated user's profile.
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CustomTokenRefreshView(TokenRefreshView):
    """
    POST /api/auth/token/refresh/
    Refresh the access token using a valid refresh token.
    """
    pass


class ParticipantListView(APIView):
    """
    GET /api/participants/
    Get all participants with their stats. Admin only.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from django.db.models import Count
        from propagation.models import ShareLog, ReactLog
        from .models import User

        users = User.objects.filter(is_active=True).order_by('id')
        
        result = []
        for i, user in enumerate(users, 1):
            share_count = ShareLog.objects.filter(shared_by=user).count()
            react_count = ReactLog.objects.filter(reacted_by=user).count()
            result.append({
                'id': user.id,
                'label': f'User_{i:02d}',
                'full_name': user.full_name,
                'education_level': user.education_level,
                'location_type': user.location_type,
                'digital_literacy': user.digital_literacy,
                'participant_group': getattr(user, 'participant_group', 'A'),
                'total_shares': share_count,
                'total_reacts': react_count,
                'joined_at': user.date_joined.isoformat() if hasattr(user, 'date_joined') else '',
            })
        
        return Response(result, status=status.HTTP_200_OK)


class AdminUsersView(APIView):
    """GET /api/admin/users/ — seed user list for experiment creation"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from .models import User
        users = User.objects.filter(is_active=True).order_by('id')
        result = [{'id': u.id, 'label': f'User_{i:02d} ({u.email})'} 
                  for i, u in enumerate(users, 1)]
        return Response(result)


class AdminPostsView(APIView):
    """GET /api/admin/posts/ — available posts for experiment creation"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from propagation.models import Post
        posts = Post.objects.all().order_by('-created_at')
        result = [{'id': p.id, 'title': p.title} for p in posts]
        return Response(result)
"""
Serializers for the propagation app (posts and interactions).
"""
from rest_framework import serializers
from .models import Experiment, Post, PostInteraction


class ExperimentSerializer(serializers.ModelSerializer):
    post_title = serializers.SerializerMethodField()
    start_time = serializers.DateTimeField(source='created_at', read_only=True)
    end_time = serializers.DateTimeField(source='ended_at', read_only=True)

    class Meta:
        model = Experiment
        fields = ['id', 'information_type', 'participant_group', 'status',
                  'created_at', 'start_time', 'end_time', 'post_title']
        read_only_fields = ['id', 'created_at']

    def get_post_title(self, obj):
        post = obj.posts.first()
        return post.title if post else 'No post'


class ExperimentDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for Experiment with stats."""
    total_shares = serializers.SerializerMethodField()
    total_reacts = serializers.SerializerMethodField()
    total_factcheck_views = serializers.SerializerMethodField()
    
    class Meta:
        model = Experiment
        fields = [
            'id', 'name', 'information_type', 'participant_group', 
            'status', 'created_at', 'ended_at',
            'total_shares', 'total_reacts', 'total_factcheck_views'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_total_shares(self, obj):
        return PostInteraction.objects.filter(
            post__experiment=obj, action='share'
        ).count()
    
    def get_total_reacts(self, obj):
        return PostInteraction.objects.filter(
            post__experiment=obj, action='react'
        ).count()
    
    def get_total_factcheck_views(self, obj):
        return PostInteraction.objects.filter(
            post__experiment=obj, action='view_factcheck'
        ).count()


class PostSerializer(serializers.ModelSerializer):
    """Serializer for Post model with user interaction status."""
    experiment = ExperimentSerializer(read_only=True)
    share_count = serializers.SerializerMethodField()
    react_count = serializers.SerializerMethodField()
    user_has_shared = serializers.SerializerMethodField()
    user_has_reacted = serializers.SerializerMethodField()
    user_has_viewed_factcheck = serializers.SerializerMethodField()
    
    class Meta:
        model = Post
        fields = [
            'id', 'title', 'content', 'created_at',
            'is_factcheck_revealed', 'factcheck_content',
            'share_count', 'react_count',
            'user_has_shared', 'user_has_reacted', 'user_has_viewed_factcheck',
            'experiment'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_share_count(self, obj):
        return obj.interactions.filter(action='share').count()
    
    def get_react_count(self, obj):
        return obj.interactions.filter(action='react').count()
    
    def get_user_has_shared(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.interactions.filter(
                user=request.user, action='share'
            ).exists()
        return False
    
    def get_user_has_reacted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.interactions.filter(
                user=request.user, action='react'
            ).exists()
        return False
    
    def get_user_has_viewed_factcheck(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.interactions.filter(
                user=request.user, action='view_factcheck'
            ).exists()
        return False


class PostCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating posts (admin only)."""
    
    class Meta:
        model = Post
        fields = [
            'id', 'experiment', 'title', 'content',
            'factcheck_content', 'seed_user', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class PostInteractionSerializer(serializers.ModelSerializer):
    """Serializer for PostInteraction model."""
    
    class Meta:
        model = PostInteraction
        fields = ['id', 'user', 'post', 'action', 'timestamp']
        read_only_fields = ['id', 'timestamp']


class FactCheckSerializer(serializers.Serializer):
    """Serializer for fact-check response."""
    is_revealed = serializers.BooleanField()
    factcheck_content = serializers.CharField(allow_blank=True)
    information_type = serializers.CharField()


class ShareResponseSerializer(serializers.Serializer):
    """Response serializer for share action."""
    success = serializers.BooleanField()
    message = serializers.CharField()
    share_count = serializers.IntegerField()


class ReactResponseSerializer(serializers.Serializer):
    """Response serializer for react action."""
    success = serializers.BooleanField()
    message = serializers.CharField()
    react_count = serializers.IntegerField()
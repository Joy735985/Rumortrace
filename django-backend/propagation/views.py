"""
Views for the propagation app (posts and interactions).
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.shortcuts import get_object_or_404
from django.db.models import Q
from .models import Experiment, Post, PostInteraction
from .serializers import (
    ExperimentSerializer, ExperimentDetailSerializer,
    PostSerializer, PostCreateSerializer,
    FactCheckSerializer, ShareResponseSerializer, ReactResponseSerializer
)


class ExperimentViewSet(viewsets.ModelViewSet):
    """ViewSet for managing experiments (admin only)."""
    queryset = Experiment.objects.all().order_by('-created_at')
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action in ['retrieve', 'list']:
            return ExperimentDetailSerializer
        return ExperimentSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'])
    def reveal_factcheck(self, request, pk=None):
        """Reveal fact-check for all posts in this experiment."""
        experiment = self.get_object()
        experiment.posts.update(is_factcheck_revealed=True)
        return Response({
            'success': True,
            'message': f'Fact-check revealed for {experiment.posts.count()} posts'
        })
    
    @action(detail=True, methods=['post'])
    def hide_factcheck(self, request, pk=None):
        """Hide fact-check for all posts in this experiment."""
        experiment = self.get_object()
        experiment.posts.update(is_factcheck_revealed=False)
        return Response({
            'success': True,
            'message': f'Fact-check hidden for {experiment.posts.count()} posts'
        })
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Mark experiment as completed."""
        from django.utils import timezone
        experiment = self.get_object()
        experiment.status = 'completed'
        experiment.ended_at = timezone.now()
        experiment.save()
        return Response(ExperimentDetailSerializer(experiment).data)


class PostViewSet(viewsets.ModelViewSet):
    """ViewSet for posts."""
    queryset = Post.objects.all().order_by('-created_at')
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return PostCreateSerializer
        return PostSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAuthenticated(), IsAdminUser()]
        return [IsAuthenticated()]
    
    def get_queryset(self):
        """
        Filter posts based on user's experiment group.
        Admins see all posts.
        """
        user = self.request.user
        if user.is_staff:
            return Post.objects.all().order_by('-created_at')
        
        # Regular users see posts from active experiments in their group
        # For now, return all posts from active experiments
        return Post.objects.filter(
            experiment__status='active'
        ).order_by('-created_at')
    
    @action(detail=False, methods=['get'])
    def feed(self, request):
        """Get personalized feed for current user."""
        user = request.user
        
        # Get posts the user can see (based on propagation chain)
        # For Phase 2, we show all posts from active experiments
        posts = Post.objects.filter(
            experiment__status='active'
        ).order_by('-created_at')
        
        serializer = PostSerializer(posts, many=True, context={'request': request})
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def share(self, request, pk=None):
        """Record a share action for a post."""
        post = self.get_object()
        user = request.user
        
        # Check if user already shared
        existing = PostInteraction.objects.filter(
            user=user, post=post, action='share'
        ).exists()
        
        if existing:
            return Response(
                ShareResponseSerializer({
                    'success': False,
                    'message': 'You have already shared this post',
                    'share_count': post.interactions.filter(action='share').count()
                }).data,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create share interaction
        PostInteraction.objects.create(
            user=user,
            post=post,
            action='share'
        )
        
        share_count = post.interactions.filter(action='share').count()
        
        return Response(ShareResponseSerializer({
            'success': True,
            'message': 'Post shared successfully',
            'share_count': share_count
        }).data)
    
    @action(detail=True, methods=['post'])
    def react(self, request, pk=None):
        """Record a react action for a post."""
        post = self.get_object()
        user = request.user
        
        # Check if user already reacted
        existing = PostInteraction.objects.filter(
            user=user, post=post, action='react'
        ).exists()
        
        if existing:
            return Response(
                ReactResponseSerializer({
                    'success': False,
                    'message': 'You have already reacted to this post',
                    'react_count': post.interactions.filter(action='react').count()
                }).data,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create react interaction
        PostInteraction.objects.create(
            user=user,
            post=post,
            action='react'
        )
        
        react_count = post.interactions.filter(action='react').count()
        
        return Response(ReactResponseSerializer({
            'success': True,
            'message': 'Reaction recorded',
            'react_count': react_count
        }).data)
    
    @action(detail=True, methods=['get'])
    def factcheck(self, request, pk=None):
        """Get fact-check status and content for a post."""
        post = self.get_object()
        user = request.user
        
        # Record that user viewed fact-check (if revealed)
        if post.is_factcheck_revealed:
            PostInteraction.objects.get_or_create(
                user=user,
                post=post,
                action='view_factcheck'
            )
        
        return Response(FactCheckSerializer({
            'is_revealed': post.is_factcheck_revealed,
            'factcheck_content': post.factcheck_content if post.is_factcheck_revealed else '',
            'information_type': post.experiment.information_type if post.experiment else ''
        }).data)


from rest_framework.views import APIView as DRFAPIView

class ExperimentCreateView(DRFAPIView):
    """
    POST /api/experiments/create/
    Create experiment and link post to it.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        from users.models import User
        data = request.data
        information_type = data.get('information_type')
        participant_group = data.get('participant_group')
        seed_user_id = data.get('seed_user_id')
        post_id = data.get('post_id')

        if not all([information_type, participant_group, seed_user_id, post_id]):
            return Response({'detail': 'All fields required.'}, status=400)

        try:
            seed_user = User.objects.get(id=seed_user_id)
            post = Post.objects.get(id=post_id)
        except (User.DoesNotExist, Post.DoesNotExist) as e:
            return Response({'detail': str(e)}, status=400)

        experiment = Experiment.objects.create(
            information_type=information_type,
            participant_group=participant_group,
            status='active',
            created_by=request.user,
        )

        # Link post to experiment and set seed user
        post.experiment = experiment
        post.seed_user = seed_user
        post.save()

        return Response({
            'id': experiment.id,
            'information_type': experiment.information_type,
            'participant_group': experiment.participant_group,
            'status': experiment.status,
            'start_time': experiment.created_at.isoformat(),
            'end_time': None,
            'seed_user': seed_user.id,
            'seed_user_label': f'User_{seed_user_id}',
            'post': post.id,
            'post_title': post.title,
        }, status=201)


class ExperimentLiveStatsView(DRFAPIView):
    """GET /api/experiments/{id}/livestats/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        from propagation.models import ShareLog, ReactLog, FactCheckView
        try:
            experiment = Experiment.objects.get(id=pk)
        except Experiment.DoesNotExist:
            return Response({'detail': 'Not found'}, status=404)

        posts = Post.objects.filter(experiment=experiment)
        total_shares = ShareLog.objects.filter(post__in=posts).count()
        total_reacts = ReactLog.objects.filter(post__in=posts).count()
        factcheck_views = FactCheckView.objects.filter(post__in=posts).count()

        # Propagation speed: shares per minute since experiment started
        from django.utils import timezone
        import datetime
        elapsed = (timezone.now() - experiment.created_at).total_seconds() / 60
        speed = round(total_shares / elapsed, 2) if elapsed > 0 else 0

        active_users = ShareLog.objects.filter(
            post__in=posts
        ).values('shared_by').distinct().count()

        return Response({
            'total_shares': total_shares,
            'total_reacts': total_reacts,
            'factcheck_views': factcheck_views,
            'propagation_speed': speed,
            'active_users': active_users,
        })


class ExperimentShareTimelineView(DRFAPIView):
    """GET /api/experiments/{id}/sharetimeline/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        from propagation.models import ShareLog
        try:
            experiment = Experiment.objects.get(id=pk)
        except Experiment.DoesNotExist:
            return Response({'detail': 'Not found'}, status=404)

        posts = Post.objects.filter(experiment=experiment)
        shares = ShareLog.objects.filter(post__in=posts).order_by('shared_at')

        timeline = []
        if shares.exists():
            start = experiment.created_at
            from django.utils import timezone
            now = timezone.now()
            total_minutes = int((now - start).total_seconds() / 60) + 1

            for minute in range(total_minutes + 1):
                cutoff = start + __import__('datetime').timedelta(minutes=minute)
                count = shares.filter(shared_at__lte=cutoff).count()
                timeline.append({'minute': minute, 'cumulative_shares': count})

        return Response({'timeline': timeline})


class ExperimentStopView(DRFAPIView):
    """PATCH /api/experiments/{id}/stop/"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        from django.utils import timezone
        try:
            experiment = Experiment.objects.get(id=pk)
        except Experiment.DoesNotExist:
            return Response({'detail': 'Not found'}, status=404)
        experiment.status = 'completed'
        experiment.ended_at = timezone.now()
        experiment.save()
        return Response({'status': 'completed'})


class PostRevealView(DRFAPIView):
    """PATCH /api/posts/{id}/reveal/"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            post = Post.objects.get(id=pk)
        except Post.DoesNotExist:
            return Response({'detail': 'Not found'}, status=404)
        post.is_factcheck_revealed = request.data.get('revealed', True)
        post.save()
        return Response({'revealed': post.is_factcheck_revealed})


class ExperimentPostsView(DRFAPIView):
    """GET /api/experiments/{id}/posts/"""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            experiment = Experiment.objects.get(id=pk)
        except Experiment.DoesNotExist:
            return Response({'detail': 'Not found'}, status=404)
        posts = Post.objects.filter(experiment=experiment)
        result = [{
            'id': p.id,
            'title': p.title,
            'is_factcheck_revealed': p.is_factcheck_revealed,
            'factcheck_content': p.factcheck_content,
            'is_true': getattr(p, 'is_true', False),
        } for p in posts]
        return Response(result)
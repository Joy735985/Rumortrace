"""
Propagation models for posts and user interactions.
These will be implemented in Phase 2.
"""
from django.db import models
from django.conf import settings


class Experiment(models.Model):
    """
    Represents a research experiment with specific information type.
    """
    INFO_TYPE_CHOICES = [
        ('true_neutral', 'True-Neutral'),
        ('true_charged', 'True-Charged'),
        ('false_neutral', 'False-Neutral'),
        ('false_charged', 'False-Charged'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('paused', 'Paused'),
    ]
    
    name = models.CharField(max_length=255)
    information_type = models.CharField(max_length=20, choices=INFO_TYPE_CHOICES)
    participant_group = models.CharField(
        max_length=1,
        choices=[('A', 'Group A'), ('B', 'Group B'), ('C', 'Group C')]
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='experiments'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'experiments'
    
    def __str__(self):
        return f"{self.name} ({self.information_type})"


class Post(models.Model):
    """
    Represents an information card/post in the social feed.
    """
    experiment = models.ForeignKey(
        Experiment,
        on_delete=models.CASCADE,
        related_name='posts'
    )
    title = models.CharField(max_length=255)
    content = models.TextField(max_length=500)  # Max 100 words approx
    is_factcheck_revealed = models.BooleanField(
        default=False,
        help_text='Whether fact-check is visible to users'
    )
    factcheck_content = models.TextField(blank=True)
    seed_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='seeded_posts',
        help_text='First user to receive this post'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'posts'
    
    def __str__(self):
        return self.title


class PostInteraction(models.Model):
    """
    Records user interactions with posts (shares, reacts, fact-check views).
    """
    ACTION_CHOICES = [
        ('share', 'Share'),
        ('react', 'React'),
        ('view_factcheck', 'View Fact-Check'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='post_interactions'
    )
    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name='interactions'
    )
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'post_interactions'
        indexes = [
            models.Index(fields=['post', 'action']),
            models.Index(fields=['user', 'timestamp']),
        ]
    
    def __str__(self):
        return f"{self.user} {self.action} {self.post}"


# Aliases for backward compatibility with network views
class ShareLog(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='share_logs')
    shared_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='share_logs')
    source_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='forwarded_shares')
    shared_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'share_logs'

    def __str__(self):
        return f"{self.shared_by} shared {self.post}"


class ReactLog(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='react_logs')
    reacted_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='react_logs')
    reacted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'react_logs'

    def __str__(self):
        return f"{self.reacted_by} reacted to {self.post}"


class FactCheckView(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='factcheck_views')
    viewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='factcheck_views')
    viewed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'factcheck_views'

    def __str__(self):
        return f"{self.viewed_by} viewed factcheck for {self.post}"
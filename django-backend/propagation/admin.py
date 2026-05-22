"""
Admin configuration for the propagation app.
"""
from django.contrib import admin
from .models import Experiment, Post, PostInteraction


@admin.register(Experiment)
class ExperimentAdmin(admin.ModelAdmin):
    list_display = ['name', 'information_type', 'participant_group', 'status', 'created_by', 'created_at']
    list_filter = ['status', 'information_type', 'participant_group']
    search_fields = ['name']
    readonly_fields = ['created_at', 'ended_at']
    
    fieldsets = (
        (None, {
            'fields': ('name', 'information_type', 'participant_group')
        }),
        ('Status', {
            'fields': ('status', 'created_by', 'created_at', 'ended_at')
        }),
    )


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['title', 'experiment', 'is_factcheck_revealed', 'seed_user', 'created_at', 'share_count', 'react_count']
    list_filter = ['is_factcheck_revealed', 'experiment__information_type', 'experiment']
    search_fields = ['title', 'content']
    readonly_fields = ['created_at', 'share_count', 'react_count']
    raw_id_fields = ['seed_user']
    
    fieldsets = (
        (None, {
            'fields': ('experiment', 'title', 'content')
        }),
        ('Fact-Check', {
            'fields': ('is_factcheck_revealed', 'factcheck_content')
        }),
        ('Propagation', {
            'fields': ('seed_user', 'created_at')
        }),
        ('Statistics', {
            'fields': ('share_count', 'react_count'),
            'classes': ('collapse',)
        }),
    )
    
    def share_count(self, obj):
        return obj.interactions.filter(action='share').count()
    share_count.short_description = 'Shares'
    
    def react_count(self, obj):
        return obj.interactions.filter(action='react').count()
    react_count.short_description = 'Reactions'


@admin.register(PostInteraction)
class PostInteractionAdmin(admin.ModelAdmin):
    list_display = ['user', 'post', 'action', 'timestamp']
    list_filter = ['action', 'timestamp']
    search_fields = ['user__email', 'post__title']
    readonly_fields = ['timestamp']
    raw_id_fields = ['user', 'post']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user', 'post')

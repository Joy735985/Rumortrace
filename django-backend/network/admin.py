"""
Admin configuration for network app.
"""
from django.contrib import admin
from .models import Connection


@admin.register(Connection)
class ConnectionAdmin(admin.ModelAdmin):
    list_display = ['id', 'from_user', 'to_user', 'created_at']
    list_filter = ['created_at']
    search_fields = ['from_user__email', 'to_user__email', 'from_user__full_name', 'to_user__full_name']
    raw_id_fields = ['from_user', 'to_user']
    date_hierarchy = 'created_at'
    ordering = ['-created_at']

    def get_queryset(self, request):
        return super().get_queryset(request).select_related('from_user', 'to_user')

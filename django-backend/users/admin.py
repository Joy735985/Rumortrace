from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin configuration for custom User model."""
    
    list_display = [
        'anonymized_id', 'email', 'full_name', 'education_level',
        'location_type', 'digital_literacy', 'participant_group',
        'is_admin', 'created_at'
    ]
    list_filter = [
        'education_level', 'location_type', 'participant_group',
        'is_admin', 'is_active', 'informed_consent'
    ]
    search_fields = ['email', 'full_name', 'anonymized_id']
    ordering = ['-created_at']
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('full_name', 'age')}),
        ('Demographics', {'fields': (
            'education_level', 'location_type', 'digital_literacy'
        )}),
        ('Research', {'fields': (
            'anonymized_id', 'participant_group', 'informed_consent'
        )}),
        ('Permissions', {'fields': (
            'is_active', 'is_staff', 'is_admin', 'is_superuser',
            'groups', 'user_permissions'
        )}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )
    
    readonly_fields = ['anonymized_id', 'created_at', 'updated_at']
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'email', 'full_name', 'password1', 'password2',
                'age', 'education_level', 'location_type',
                'digital_literacy', 'informed_consent'
            ),
        }),
    )

"""
URL configuration for RumorTrace project.
"""
from django.contrib import admin
from django.urls import path, include
from users.views import ParticipantListView, AdminUsersView, AdminPostsView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/', include('propagation.urls')),
    path('api/network/', include('network.urls')),
    path('api/analytics/', include('analytics.urls')),
    path('api/participants/', ParticipantListView.as_view(), name='participants'),
    path('api/admin/users/', AdminUsersView.as_view(), name='admin-users'),
    path('api/admin/posts/', AdminPostsView.as_view(), name='admin-posts'),
]
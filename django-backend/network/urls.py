"""
URL patterns for network graph endpoints.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NetworkGraphViewSet, ConnectionViewSet

router = DefaultRouter()
router.register(r'graph', NetworkGraphViewSet, basename='network-graph')
router.register(r'connections', ConnectionViewSet, basename='connections')

urlpatterns = [
    path('', include(router.urls)),
]

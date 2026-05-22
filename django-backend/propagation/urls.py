"""
URL configuration for the propagation app.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ExperimentViewSet, PostViewSet, ExperimentCreateView,
    ExperimentLiveStatsView, ExperimentShareTimelineView,
    ExperimentStopView, PostRevealView, ExperimentPostsView,
)

router = DefaultRouter()
router.register(r'experiments', ExperimentViewSet, basename='experiment')
router.register(r'posts', PostViewSet, basename='post')

urlpatterns = [
    path('', include(router.urls)),
    path('experiments/create/', ExperimentCreateView.as_view(), name='experiment-create'),
    path('experiments/<int:pk>/livestats/', ExperimentLiveStatsView.as_view(), name='experiment-livestats'),
    path('experiments/<int:pk>/sharetimeline/', ExperimentShareTimelineView.as_view(), name='experiment-timeline'),
    path('experiments/<int:pk>/stop/', ExperimentStopView.as_view(), name='experiment-stop'),
    path('experiments/<int:pk>/posts/', ExperimentPostsView.as_view(), name='experiment-posts'),
    path('posts/<int:pk>/reveal/', PostRevealView.as_view(), name='post-reveal'),
]
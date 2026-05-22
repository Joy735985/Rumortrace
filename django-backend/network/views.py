"""
Network views for graph visualization API.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.utils import timezone

from .models import Connection
from .serializers import (
    NetworkGraphSerializer,
    NetworkStatsSerializer,
    ConnectionSerializer
)
from users.models import User
from propagation.models import Post, ShareLog, ReactLog, FactCheckView


class NetworkGraphViewSet(viewsets.ViewSet):
    """
    ViewSet for network graph visualization.
    
    GET /api/network/graph/?post={id}
    Returns nodes and edges for the network graph.
    """
    permission_classes = [IsAuthenticated]

    def list(self, request):
        """
        Get the network graph for a specific post.
        
        Query params:
            post (int): The post ID to visualize propagation for
        
        Returns:
            {
                "nodes": [{"id": 1, "label": "User_01", "status": "shared", "timestamp": "..."}],
                "edges": [{"source": 1, "target": 2}]
            }
        """
        post_id = request.query_params.get('post')
        
        # Get all users who are part of any experiment
        users = User.objects.filter(is_active=True)
        
        # Get connections between users
        connections = Connection.objects.all()
        
        # Build nodes list
        nodes = []
        for index, user in enumerate(users, start=1):
            node_data = {
                'id': user.id,
                'label': f'User_{str(index).zfill(2)}',
                'status': 'unseen',
                'timestamp': None
            }
            
            if post_id:
                # Check user's interaction status with this post
                post = Post.objects.filter(id=post_id).first()
                if post:
                    # Check if user is the seed (first to share)
                    first_share = ShareLog.objects.filter(
                        post_id=post_id
                    ).order_by('shared_at').first()
                    
                    if first_share and first_share.shared_by_id == user.id:
                        node_data['status'] = 'seed'
                        node_data['timestamp'] = first_share.shared_at.isoformat()
                    else:
                        # Check for fact-check view (highest priority after seed)
                        factcheck_view = FactCheckView.objects.filter(
                            viewed_by=user,
                            post_id=post_id
                        ).first()
                        
                        if factcheck_view:
                            node_data['status'] = 'factchecked'
                            node_data['timestamp'] = factcheck_view.viewed_at.isoformat()
                        else:
                            # Check for share
                            share_log = ShareLog.objects.filter(
                                shared_by=user,
                                post_id=post_id
                            ).first()
                            
                            if share_log:
                                node_data['status'] = 'shared'
                                node_data['timestamp'] = share_log.shared_at.isoformat()
                            else:
                                # Check for react
                                react_log = ReactLog.objects.filter(
                                    reacted_by=user,
                                    post_id=post_id
                                ).first()
                                
                                if react_log:
                                    node_data['status'] = 'reacted'
                                    node_data['timestamp'] = react_log.reacted_at.isoformat()
            
            nodes.append(node_data)
        
        # Build edges list from connections
        edges = []
        for connection in connections:
            edges.append({
                'source': connection.from_user_id,
                'target': connection.to_user_id
            })
        
        data = {
            'nodes': nodes,
            'edges': edges
        }
        
        serializer = NetworkGraphSerializer(data)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        """
        Get statistics for the network graph.
        
        Query params:
            post (int): The post ID to get stats for
        """
        post_id = request.query_params.get('post')
        
        total_nodes = User.objects.filter(is_active=True).count()
        
        if post_id:
            total_shares = ShareLog.objects.filter(post_id=post_id).count()
            total_reacts = ReactLog.objects.filter(post_id=post_id).count()
            factcheck_views = FactCheckView.objects.filter(post_id=post_id).count()
        else:
            total_shares = ShareLog.objects.count()
            total_reacts = ReactLog.objects.count()
            factcheck_views = FactCheckView.objects.count()
        
        data = {
            'totalNodes': total_nodes,
            'totalShares': total_shares,
            'totalReacts': total_reacts,
            'factcheckViews': factcheck_views
        }
        
        serializer = NetworkStatsSerializer(data)
        return Response(serializer.data)


class ConnectionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing user connections.
    Admin-only for creating/deleting connections.
    """
    queryset = Connection.objects.all()
    serializer_class = ConnectionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Filter connections based on query params."""
        queryset = Connection.objects.all()
        user_id = self.request.query_params.get('user')
        
        if user_id:
            queryset = queryset.filter(
                Q(from_user_id=user_id) | Q(to_user_id=user_id)
            )
        
        return queryset

    def create(self, request):
        """Create a new connection (admin only)."""
        if not request.user.is_admin:
            return Response(
                {'error': 'Admin access required'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().create(request)

    def destroy(self, request, pk=None):
        """Delete a connection (admin only)."""
        if not request.user.is_admin:
            return Response(
                {'error': 'Admin access required'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().destroy(request, pk)
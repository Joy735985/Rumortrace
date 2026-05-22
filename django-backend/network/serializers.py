"""
Network serializers for graph visualization.
"""
from rest_framework import serializers
from .models import Connection


class NetworkNodeSerializer(serializers.Serializer):
    """Serializer for network graph nodes."""
    id = serializers.IntegerField()
    label = serializers.CharField()
    status = serializers.ChoiceField(choices=[
        'unseen', 'shared', 'reacted', 'factchecked', 'seed'
    ])
    timestamp = serializers.DateTimeField(allow_null=True)


class NetworkEdgeSerializer(serializers.Serializer):
    """Serializer for network graph edges."""
    source = serializers.IntegerField()
    target = serializers.IntegerField()


class NetworkGraphSerializer(serializers.Serializer):
    """Serializer for the complete network graph."""
    nodes = NetworkNodeSerializer(many=True)
    edges = NetworkEdgeSerializer(many=True)


class ConnectionSerializer(serializers.ModelSerializer):
    """Serializer for user connections."""
    from_user_name = serializers.CharField(source='from_user.full_name', read_only=True)
    to_user_name = serializers.CharField(source='to_user.full_name', read_only=True)

    class Meta:
        model = Connection
        fields = ['id', 'from_user', 'to_user', 'from_user_name', 'to_user_name', 'created_at']
        read_only_fields = ['created_at']


class NetworkStatsSerializer(serializers.Serializer):
    """Serializer for network statistics."""
    totalNodes = serializers.IntegerField()
    totalShares = serializers.IntegerField()
    totalReacts = serializers.IntegerField()
    factcheckViews = serializers.IntegerField()

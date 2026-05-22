"""
Network models for graph visualization.
These will be implemented in Phase 3.
"""
from django.db import models
from django.conf import settings


class Connection(models.Model):
    """
    Represents a connection between two users in the social network.
    Used for network graph visualization.
    """
    from_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='connections_from'
    )
    to_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='connections_to'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'network_connections'
        unique_together = ['from_user', 'to_user']
    
    def __str__(self):
        return f"{self.from_user} -> {self.to_user}"

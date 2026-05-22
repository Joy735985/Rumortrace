"""
Analytics models for tracking propagation metrics.
These will be implemented in Phase 5.
"""
from django.db import models


class PropagationSnapshot(models.Model):
    """
    Periodic snapshot of propagation state for analytics.
    """
    experiment = models.ForeignKey(
        'propagation.Experiment',
        on_delete=models.CASCADE,
        related_name='snapshots'
    )
    timestamp = models.DateTimeField(auto_now_add=True)
    total_shares = models.IntegerField(default=0)
    total_reacts = models.IntegerField(default=0)
    factcheck_views = models.IntegerField(default=0)
    susceptible_count = models.IntegerField(default=0)  # S in SIR
    infected_count = models.IntegerField(default=0)     # I in SIR
    recovered_count = models.IntegerField(default=0)    # R in SIR
    
    class Meta:
        db_table = 'propagation_snapshots'
        ordering = ['timestamp']
    
    def __str__(self):
        return f"{self.experiment} at {self.timestamp}"

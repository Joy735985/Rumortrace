'use client';

import { NetworkNode, NODE_COLORS, STATUS_LABELS } from '@/types/network';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, User, Clock, Share2, ThumbsUp, CheckCircle, Eye } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

interface UserActivityPanelProps {
  node: NetworkNode | null;
  onClose: () => void;
}

// Mock activity log for demo
const getMockActivityLog = (node: NetworkNode) => {
  const activities = [];
  
  if (node.status === 'seed') {
    activities.push({
      action: 'Started propagation',
      icon: Share2,
      timestamp: node.timestamp || new Date().toISOString(),
      description: 'This user was the seed node for this post'
    });
  }
  
  if (node.status === 'shared' || node.status === 'factchecked') {
    activities.push({
      action: 'Shared post',
      icon: Share2,
      timestamp: node.timestamp || new Date().toISOString(),
      description: 'User shared the post with their connections'
    });
  }
  
  if (node.status === 'reacted') {
    activities.push({
      action: 'Reacted to post',
      icon: ThumbsUp,
      timestamp: node.timestamp || new Date().toISOString(),
      description: 'User reacted to the post but did not share'
    });
  }
  
  if (node.status === 'factchecked') {
    activities.push({
      action: 'Viewed fact-check',
      icon: CheckCircle,
      timestamp: node.timestamp || new Date().toISOString(),
      description: 'User viewed the fact-check before sharing'
    });
  }
  
  if (node.status === 'unseen') {
    activities.push({
      action: 'Post delivered',
      icon: Eye,
      timestamp: null,
      description: 'Post is available but user has not interacted yet'
    });
  }
  
  return activities;
};

export function UserActivityPanel({ node, onClose }: UserActivityPanelProps) {
  if (!node) return null;

  const activities = getMockActivityLog(node);

  const formatTime = (timestamp: string | null) => {
    if (!timestamp) return 'Pending';
    try {
      return format(new Date(timestamp), 'MMM d, yyyy h:mm a');
    } catch {
      return timestamp;
    }
  };

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-card border-l border-border shadow-xl z-50 overflow-y-auto">
      <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: NODE_COLORS[node.status] }}
          >
            {node.label.replace('User_', '')}
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{node.label}</h3>
            <Badge 
              variant="secondary"
              className="text-xs"
              style={{ 
                backgroundColor: `${NODE_COLORS[node.status]}20`,
                color: NODE_COLORS[node.status] 
              }}
            >
              {STATUS_LABELS[node.status]}
            </Badge>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-4 space-y-4">
        {/* User Info */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              User Information
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">ID</span>
              <span className="font-mono text-foreground">{node.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Label</span>
              <span className="text-foreground">{node.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span style={{ color: NODE_COLORS[node.status] }}>{STATUS_LABELS[node.status]}</span>
            </div>
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              Activity Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.map((activity, index) => {
                const Icon = activity.icon;
                return (
                  <div key={index} className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatTime(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Last Action Time */}
        {node.timestamp && (
          <Card className="border-border">
            <CardContent className="py-3">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Last action:</span>
                <span className="text-foreground font-medium">
                  {formatDistanceToNow(new Date(node.timestamp), { addSuffix: true })}
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

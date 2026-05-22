'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { NetworkGraph } from '@/components/network-graph';
import { UserActivityPanel } from '@/components/user-activity-panel';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  RefreshCw, 
  Users, 
  Share2, 
  ThumbsUp, 
  CheckCircle, 
  Loader2,
  AlertCircle 
} from 'lucide-react';
import { networkAPI } from '@/lib/api';
import { NetworkNode, NetworkEdge, NetworkStats, NODE_COLORS } from '@/types/network';

// Demo data for when backend is not connected
const DEMO_NODES: NetworkNode[] = [
  { id: 1, label: 'User_01', status: 'seed', timestamp: '2026-05-20T14:30:00Z' },
  { id: 2, label: 'User_02', status: 'shared', timestamp: '2026-05-20T14:35:00Z' },
  { id: 3, label: 'User_03', status: 'factchecked', timestamp: '2026-05-20T14:40:00Z' },
  { id: 4, label: 'User_04', status: 'reacted', timestamp: '2026-05-20T14:45:00Z' },
  { id: 5, label: 'User_05', status: 'unseen', timestamp: null },
  { id: 6, label: 'User_06', status: 'shared', timestamp: '2026-05-20T14:50:00Z' },
  { id: 7, label: 'User_07', status: 'unseen', timestamp: null },
  { id: 8, label: 'User_08', status: 'reacted', timestamp: '2026-05-20T14:55:00Z' },
  { id: 9, label: 'User_09', status: 'factchecked', timestamp: '2026-05-20T15:00:00Z' },
  { id: 10, label: 'User_10', status: 'unseen', timestamp: null },
  { id: 11, label: 'User_11', status: 'shared', timestamp: '2026-05-20T15:05:00Z' },
  { id: 12, label: 'User_12', status: 'reacted', timestamp: '2026-05-20T15:10:00Z' },
  { id: 13, label: 'User_13', status: 'unseen', timestamp: null },
  { id: 14, label: 'User_14', status: 'factchecked', timestamp: '2026-05-20T15:15:00Z' },
  { id: 15, label: 'User_15', status: 'unseen', timestamp: null },
];

const DEMO_EDGES: NetworkEdge[] = [
  { source: 1, target: 2 },
  { source: 1, target: 3 },
  { source: 1, target: 4 },
  { source: 2, target: 5 },
  { source: 2, target: 6 },
  { source: 3, target: 7 },
  { source: 3, target: 8 },
  { source: 4, target: 9 },
  { source: 6, target: 10 },
  { source: 6, target: 11 },
  { source: 8, target: 12 },
  { source: 9, target: 13 },
  { source: 11, target: 14 },
  { source: 11, target: 15 },
];

interface Experiment {
  id: number;
  name: string;
}

interface Post {
  id: number;
  title: string;
  experiment: number;
}

export default function NetworkPage() {
  const [nodes, setNodes] = useState<NetworkNode[]>(DEMO_NODES);
  const [edges, setEdges] = useState<NetworkEdge[]>(DEMO_EDGES);
  const [stats, setStats] = useState<NetworkStats>({
    totalNodes: DEMO_NODES.length,
    totalShares: DEMO_NODES.filter(n => n.status === 'shared' || n.status === 'seed').length,
    totalReacts: DEMO_NODES.filter(n => n.status === 'reacted').length,
    factcheckViews: DEMO_NODES.filter(n => n.status === 'factchecked').length,
  });
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedExperiment, setSelectedExperiment] = useState<string>('');
  const [selectedPost, setSelectedPost] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(true);

  // Fetch experiments on mount
  useEffect(() => {
    const fetchExperiments = async () => {
      try {
        const data = await networkAPI.getExperiments();
        setExperiments(data);
        setIsDemo(false);
      } catch {
        // Use demo mode if backend is not available
        setIsDemo(true);
        setExperiments([
          { id: 1, name: 'Demo Experiment 1' },
          { id: 2, name: 'Demo Experiment 2' },
        ]);
      }
    };
    fetchExperiments();
  }, []);

  // Fetch posts when experiment changes
  useEffect(() => {
    const fetchPosts = async () => {
      if (!selectedExperiment) return;
      
      try {
        const data = await networkAPI.getPosts(parseInt(selectedExperiment));
        setPosts(data);
      } catch {
        setPosts([
          { id: 1, title: 'Demo Post 1', experiment: parseInt(selectedExperiment) },
          { id: 2, title: 'Demo Post 2', experiment: parseInt(selectedExperiment) },
        ]);
      }
    };
    fetchPosts();
  }, [selectedExperiment]);

  // Fetch network graph data
  const fetchNetworkData = useCallback(async () => {
    if (!selectedPost && !isDemo) return;

    setIsLoading(true);
    setError(null);

    try {
      const postId = selectedPost ? parseInt(selectedPost) : undefined;
      const graphData = await networkAPI.getNetworkGraph(postId);
      
      setNodes(graphData.nodes);
      setEdges(graphData.edges);
      
      // Calculate stats
      const newStats: NetworkStats = {
        totalNodes: graphData.nodes.length,
        totalShares: graphData.nodes.filter((n: NetworkNode) => n.status === 'shared' || n.status === 'seed').length,
        totalReacts: graphData.nodes.filter((n: NetworkNode) => n.status === 'reacted').length,
        factcheckViews: graphData.nodes.filter((n: NetworkNode) => n.status === 'factchecked').length,
      };
      setStats(newStats);
      setIsDemo(false);
    } catch {
      // Keep demo data if fetch fails
      if (nodes.length === 0) {
        setNodes(DEMO_NODES);
        setEdges(DEMO_EDGES);
      }
      setError('Could not connect to server. Showing demo data.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedPost, isDemo, nodes.length]);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    if (isDemo) return;
    
    const interval = setInterval(() => {
      fetchNetworkData();
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchNetworkData, isDemo]);

  // Fetch when post selection changes
  useEffect(() => {
    if (selectedPost) {
      fetchNetworkData();
    }
  }, [selectedPost, fetchNetworkData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchNetworkData();
    setIsRefreshing(false);
  };

  const handleNodeClick = (node: NetworkNode) => {
    setSelectedNode(node);
  };

  return (
    <ProtectedRoute>
      <div className="flex flex-col h-screen bg-background">
        {/* Top Stats Bar */}
        <div className="border-b border-border bg-card px-4 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Stats */}
            <div className="flex flex-wrap items-center gap-4">
              <StatCard 
                icon={<Users className="h-4 w-4" />} 
                label="Total Nodes" 
                value={stats.totalNodes}
                color="text-blue-500" 
              />
              <StatCard 
                icon={<Share2 className="h-4 w-4" />} 
                label="Shares" 
                value={stats.totalShares}
                color="text-red-500" 
              />
              <StatCard 
                icon={<ThumbsUp className="h-4 w-4" />} 
                label="Reacts" 
                value={stats.totalReacts}
                color="text-yellow-500" 
              />
              <StatCard 
                icon={<CheckCircle className="h-4 w-4" />} 
                label="Fact-Checks" 
                value={stats.factcheckViews}
                color="text-green-500" 
              />
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <Select value={selectedExperiment} onValueChange={setSelectedExperiment}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select experiment" />
                </SelectTrigger>
                <SelectContent>
                  {experiments.map((exp) => (
                    <SelectItem key={exp.id} value={exp.id.toString()}>
                      {exp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select 
                value={selectedPost} 
                onValueChange={setSelectedPost}
                disabled={!selectedExperiment}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select post" />
                </SelectTrigger>
                <SelectContent>
                  {posts.map((post) => (
                    <SelectItem key={post.id} value={post.id.toString()}>
                      {post.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                {isRefreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                <span className="ml-2 hidden sm:inline">Refresh</span>
              </Button>

              {isDemo && (
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  Demo Mode
                </Badge>
              )}
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mt-2 flex items-center gap-2 text-sm text-yellow-600">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}
        </div>

        {/* Main Graph Area */}
        <div className="flex-1 relative">
          {isLoading && nodes.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">Loading network graph...</p>
              </div>
            </div>
          ) : (
            <NetworkGraph
              nodes={nodes}
              edges={edges}
              onNodeClick={handleNodeClick}
            />
          )}
        </div>

        {/* User Activity Panel */}
        {selectedNode && (
          <UserActivityPanel
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}

// Stat Card Component
function StatCard({ 
  icon, 
  label, 
  value, 
  color 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: number;
  color: string;
}) {
  return (
    <Card className="border-border">
      <CardContent className="flex items-center gap-2 py-2 px-3">
        <span className={color}>{icon}</span>
        <div className="text-xs">
          <span className="text-muted-foreground">{label}: </span>
          <span className="font-semibold text-foreground">{value}</span>
        </div>
      </CardContent>
    </Card>
  );
}

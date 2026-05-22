'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { experimentsAPI } from '@/lib/dashboard-api';
import type { Experiment, LiveStats, ShareTimeline } from '@/types/dashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Users, Share2, ThumbsUp, Eye, Zap, RefreshCw } from 'lucide-react';

function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function LiveMonitor() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [stats, setStats] = useState<LiveStats | null>(null);
  const [timeline, setTimeline] = useState<ShareTimeline[]>([]);
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    experimentsAPI.getAll().then((data) => {
      const active = data.filter((e) => e.status === 'active');
      setExperiments(data);
      if (active.length > 0) setSelectedId(String(active[0].id));
    });
  }, []);

  const fetchLiveData = useCallback(async () => {
    if (!selectedId) return;
    setLoading(true);
    try {
      const [liveStats, shareTimeline] = await Promise.all([
        experimentsAPI.getLiveStats(Number(selectedId)),
        experimentsAPI.getShareTimeline(Number(selectedId)),
      ]);
      setStats(liveStats);
      setTimeline(shareTimeline);
    } catch (err) {
      console.error('Failed to fetch live data', err);
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId) return;
    fetchLiveData();
    intervalRef.current = setInterval(fetchLiveData, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [selectedId, fetchLiveData]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Live Monitor</h2>
          <p className="text-sm text-muted-foreground">Auto-refreshes every 5 seconds</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Select experiment..." />
            </SelectTrigger>
            <SelectContent>
              {experiments.map((e) => (
                <SelectItem key={e.id} value={String(e.id)}>
                  #{e.id} — {e.post_title.slice(0, 25)}...
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchLiveData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {!selectedId ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center text-muted-foreground">
            Select an experiment to monitor.
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Live Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              icon={Share2}
              label="Total Shares"
              value={stats?.total_shares ?? '—'}
              color="bg-red-500/10 text-red-400"
            />
            <StatCard
              icon={ThumbsUp}
              label="Total Reacts"
              value={stats?.total_reacts ?? '—'}
              color="bg-yellow-500/10 text-yellow-400"
            />
            <StatCard
              icon={Eye}
              label="Fact-Check Views"
              value={stats?.factcheck_views ?? '—'}
              color="bg-green-500/10 text-green-400"
            />
            <StatCard
              icon={Zap}
              label="Shares / Min"
              value={stats ? stats.propagation_speed.toFixed(1) : '—'}
              color="bg-orange-500/10 text-orange-400"
            />
            <StatCard
              icon={Users}
              label="Active Users"
              value={stats?.active_users ?? '—'}
              color="bg-blue-500/10 text-blue-400"
            />
          </div>

          {/* Propagation Timeline Chart */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground">
                Propagation Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              {timeline.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No propagation data yet. Waiting for shares...
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timeline} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="minute"
                      label={{ value: 'Minutes', position: 'insideBottom', offset: -2 }}
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      label={{ value: 'Cumulative Shares', angle: -90, position: 'insideLeft' }}
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      labelFormatter={(v) => `Minute ${v}`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="cumulative_shares"
                      name="Cumulative Shares"
                      stroke="#EF4444"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

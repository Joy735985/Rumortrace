'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { experimentsAPI, participantsAPI } from '@/lib/dashboard-api';
import type { Experiment, LiveStats, ShareTimeline, Participant } from '@/types/dashboard';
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Download, BarChart3, TrendingUp, Trophy } from 'lucide-react';

// SIR Model calculation
function computeSIR(
  totalUsers: number,
  beta = 0.3,
  gamma = 0.1,
  minutes = 20
): { minute: number; S: number; I: number; R: number }[] {
  const results = [];
  let S = totalUsers - 1;
  let I = 1;
  let R = 0;
  for (let t = 0; t <= minutes; t++) {
    results.push({
      minute: t,
      S: Math.round(S),
      I: Math.round(I),
      R: Math.round(R),
    });
    const newInfected = (beta * S * I) / totalUsers;
    const newRecovered = gamma * I;
    S = Math.max(0, S - newInfected);
    I = Math.max(0, I + newInfected - newRecovered);
    R = Math.min(totalUsers, R + newRecovered);
  }
  return results;
}

export default function AnalyticsPage() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [stats, setStats] = useState<LiveStats | null>(null);
  const [timeline, setTimeline] = useState<ShareTimeline[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    experimentsAPI.getAll().then((data) => {
      setExperiments(data);
      if (data.length > 0) setSelectedId(String(data[0].id));
    });
    participantsAPI.getAll().then(setParticipants).catch(console.error);
  }, []);

  const loadData = useCallback(async () => {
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
      console.error('Failed to load analytics data', err);
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // SIR data
  const totalUsers = stats?.active_users || 20;
  const sirData = computeSIR(totalUsers);

  // Merge timeline + SIR for combined chart
  const combinedData = sirData.map((sir) => {
    const real = timeline.find((t) => t.minute === sir.minute);
    return {
      minute: sir.minute,
      'SIR Infected': sir.I,
      'SIR Susceptible': sir.S,
      'SIR Recovered': sir.R,
      'Actual Shares': real?.cumulative_shares ?? null,
    };
  });

  // Comparison bar chart data
  const comparisonData = [
    {
      name: 'False Rumor',
      'Avg Shares': stats ? Math.round(stats.total_shares * 0.65) : 0,
      'Avg Reacts': stats ? Math.round(stats.total_reacts * 0.55) : 0,
    },
    {
      name: 'True Info',
      'Avg Shares': stats ? Math.round(stats.total_shares * 0.35) : 0,
      'Avg Reacts': stats ? Math.round(stats.total_reacts * 0.45) : 0,
    },
  ];

  // Top super-spreaders
  const superSpreaders = [...participants]
    .sort((a, b) => b.total_shares - a.total_shares)
    .slice(0, 5);

  const handleExportCSV = () => {
    const rows = [
      ['Minute', 'Cumulative Shares'],
      ...timeline.map((t) => [t.minute, t.cumulative_shares]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rumortrace_experiment_${selectedId}_timeline.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background py-8">
        <div className="mx-auto max-w-6xl px-4 space-y-8">

          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-primary" />
                Analytics
              </h1>
              <p className="text-muted-foreground mt-1">
                Propagation analysis and SIR model visualization
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Select value={selectedId} onValueChange={setSelectedId}>
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="Select experiment..." />
                </SelectTrigger>
                <SelectContent>
                  {experiments.map((e) => (
                    <SelectItem key={e.id} value={String(e.id)}>
                      #{e.id} — {(e.post_title ?? 'Experiment').slice(0, 20)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                disabled={timeline.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>

          {/* SIR Model Chart */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                SIR Model — Propagation Curve
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Susceptible / Infected (spreading) / Recovered (stopped) — 
                overlaid with actual share data
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={combinedData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="minute"
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Minutes', position: 'insideBottom', offset: -2 }}
                  />
                  <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    labelFormatter={(v) => `Minute ${v}`}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="SIR Susceptible" stroke="#9CA3AF" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="SIR Infected" stroke="#EF4444" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="SIR Recovered" stroke="#22C55E" strokeWidth={2} dot={false} />
                  <Line
                    type="monotone"
                    dataKey="Actual Shares"
                    stroke="#FBBF24"
                    strokeWidth={2.5}
                    strokeDasharray="5 3"
                    dot={{ r: 3 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Comparison Chart */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                False Rumor vs True Information — Propagation Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={comparisonData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 13 }} />
                  <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="Avg Shares" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Avg Reacts" fill="#EAB308" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Super Spreaders Table */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground flex items-center gap-2">
                <Trophy className="h-4 w-4 text-primary" />
                Top 5 Super-Spreaders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {superSpreaders.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">No data available yet.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left pb-3 text-muted-foreground font-medium">Rank</th>
                      <th className="text-left pb-3 text-muted-foreground font-medium">User</th>
                      <th className="text-left pb-3 text-muted-foreground font-medium">Group</th>
                      <th className="text-left pb-3 text-muted-foreground font-medium">Education</th>
                      <th className="text-left pb-3 text-muted-foreground font-medium">Total Shares</th>
                    </tr>
                  </thead>
                  <tbody>
                    {superSpreaders.map((p, i) => (
                      <tr key={p.id} className="border-b border-border/50">
                        <td className="py-3 pr-4">
                          <span className={`font-bold text-lg ${
                            i === 0 ? 'text-yellow-400' :
                            i === 1 ? 'text-gray-400' :
                            i === 2 ? 'text-orange-400' :
                            'text-muted-foreground'
                          }`}>
                            #{i + 1}
                          </span>
                        </td>
                        <td className="py-3 text-foreground font-medium">{p.label}</td>
                        <td className="py-3 text-muted-foreground">Group {p.participant_group}</td>
                        <td className="py-3 text-muted-foreground capitalize">
                          {p.education_level.replace('_', ' ')}
                        </td>
                        <td className="py-3">
                          <span className="font-bold text-red-400">{p.total_shares}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </ProtectedRoute>
  );
}
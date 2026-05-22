'use client';

import { useState, useEffect, useMemo } from 'react';
import { participantsAPI } from '@/lib/dashboard-api';
import type { Participant, ParticipantGroup } from '@/types/dashboard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download, Users, RefreshCw } from 'lucide-react';

const EDUCATION_LABELS: Record<string, string> = {
  high_school: 'High School',
  undergraduate: 'Undergraduate',
  graduate: 'Graduate',
};

const LOCATION_LABELS: Record<string, string> = {
  urban: 'Urban',
  semi_urban: 'Semi-Urban',
  rural: 'Rural',
};

export function ParticipantList() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const loadParticipants = async () => {
    setLoading(true);
    try {
      const data = await participantsAPI.getAll();
      setParticipants(data);
    } catch (err) {
      console.error('Failed to load participants', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParticipants();
  }, []);

  const filtered = useMemo(() => {
    if (groupFilter === 'all') return participants;
    return participants.filter(p => p.participant_group === groupFilter);
  }, [participants, groupFilter]);

  const handleExport = () => {
    participantsAPI.exportCSV(filtered);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Participants</h2>
          <p className="text-sm text-muted-foreground">
            {filtered.length} participants shown
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={groupFilter} onValueChange={setGroupFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Filter by group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Groups</SelectItem>
              <SelectItem value="A">Group A</SelectItem>
              <SelectItem value="B">Group B</SelectItem>
              <SelectItem value="C">Group C</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={loadParticipants}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button size="sm" onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center text-muted-foreground">
            Loading participants...
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center">
            <Users className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No participants found.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">ID</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Label</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Education</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Location</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Dig. Literacy</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Group</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Shares</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Reacts</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">#{p.id}</td>
                    <td className="px-4 py-3 text-foreground font-medium">{p.label}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {EDUCATION_LABELS[p.education_level] ?? p.education_level}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {LOCATION_LABELS[p.location_type] ?? p.location_type}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={`h-2 w-2 rounded-full ${
                              i < p.digital_literacy ? 'bg-primary' : 'bg-muted'
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-muted-foreground text-xs">{p.digital_literacy}/5</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">Group {p.participant_group}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-red-400">{p.total_shares}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-yellow-400">{p.total_reacts}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

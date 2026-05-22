'use client';

import { useState, useEffect, useCallback } from 'react';
import { experimentsAPI, adminAPI } from '@/lib/dashboard-api';
import type { Experiment, InformationType, ParticipantGroup } from '@/types/dashboard';
import { INFO_TYPE_LABELS, INFO_TYPE_COLORS, GROUP_LABELS } from '@/types/dashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Plus, Square, RefreshCw, FlaskConical } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ExperimentList() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [seedUsers, setSeedUsers] = useState<{ id: number; label: string }[]>([]);
  const [availablePosts, setAvailablePosts] = useState<{ id: number; title: string }[]>([]);

  // New experiment form state
  const [formData, setFormData] = useState({
    information_type: '' as InformationType,
    participant_group: '' as ParticipantGroup,
    seed_user_id: '',
    post_id: '',
  });

  const loadExperiments = useCallback(async () => {
    try {
      const data = await experimentsAPI.getAll();
      setExperiments(data);
    } catch (err) {
      console.error('Failed to load experiments', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExperiments();
  }, [loadExperiments]);

  const openCreateModal = async () => {
    setShowCreateModal(true);
    try {
      const [users, posts] = await Promise.all([
        adminAPI.getSeedUsers(),
        adminAPI.getAvailablePosts(),
      ]);
      setSeedUsers(users);
      setAvailablePosts(posts);
    } catch (err) {
      console.error('Failed to load form data', err);
    }
  };

  const handleCreate = async () => {
    if (!formData.information_type || !formData.participant_group || 
        !formData.seed_user_id || !formData.post_id) {
      alert('Please fill in all fields.');
      return;
    }
    setCreating(true);
    try {
      await experimentsAPI.create({
        information_type: formData.information_type,
        participant_group: formData.participant_group,
        seed_user_id: Number(formData.seed_user_id),
        post_id: Number(formData.post_id),
      });
      setShowCreateModal(false);
      setFormData({ information_type: '' as InformationType, participant_group: '' as ParticipantGroup, seed_user_id: '', post_id: '' });
      await loadExperiments();
    } catch (err) {
      console.error('Failed to create experiment', err);
      alert('Failed to create experiment. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const handleStop = async (id: number) => {
    if (!confirm('Stop this experiment? This cannot be undone.')) return;
    try {
      await experimentsAPI.stop(id);
      await loadExperiments();
    } catch (err) {
      console.error('Failed to stop experiment', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Experiments</h2>
          <p className="text-sm text-muted-foreground">
            {experiments.length} total — {experiments.filter(e => e.status === 'active').length} active
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={loadExperiments}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4 mr-2" />
            New Experiment
          </Button>
        </div>
      </div>

      {/* Experiments Table */}
      {loading ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center text-muted-foreground">
            Loading experiments...
          </CardContent>
        </Card>
      ) : experiments.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center">
            <FlaskConical className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No experiments yet. Create one to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">ID</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Information Type</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Group</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Post</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Status</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Started</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {experiments.map((exp) => (
                  <tr key={exp.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-foreground font-mono">#{exp.id}</td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                        INFO_TYPE_COLORS[exp.information_type]
                      )}>
                        {INFO_TYPE_LABELS[exp.information_type]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">Group {exp.participant_group}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground max-w-[150px] truncate">
                      {exp.post_title}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium',
                        exp.status === 'active'
                          ? 'bg-green-500/10 text-green-400'
                          : 'bg-muted text-muted-foreground'
                      )}>
                        <span className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          exp.status === 'active' ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground'
                        )} />
                        {exp.status === 'active' ? 'Active' : 'Completed'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(exp.start_time).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {exp.status === 'active' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleStop(exp.id)}
                        >
                          <Square className="h-3.5 w-3.5 mr-1" />
                          Stop
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create Experiment Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Experiment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Information Type</Label>
              <Select
                value={formData.information_type}
                onValueChange={(v) => setFormData(f => ({ ...f, information_type: v as InformationType }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(INFO_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Participant Group</Label>
              <Select
                value={formData.participant_group}
                onValueChange={(v) => setFormData(f => ({ ...f, participant_group: v as ParticipantGroup }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select group..." />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(GROUP_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Seed User (Starting Node)</Label>
              <Select
                value={formData.seed_user_id}
                onValueChange={(v) => setFormData(f => ({ ...f, seed_user_id: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select seed user..." />
                </SelectTrigger>
                <SelectContent>
                  {seedUsers.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>{u.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Post to Use</Label>
              <Select
                value={formData.post_id}
                onValueChange={(v) => setFormData(f => ({ ...f, post_id: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select post..." />
                </SelectTrigger>
                <SelectContent>
                  {availablePosts.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>{p.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating ? 'Creating...' : 'Create Experiment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

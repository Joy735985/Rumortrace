'use client';

import { useState, useEffect } from 'react';
import { experimentsAPI, revealAPI } from '@/lib/dashboard-api';
import type { Experiment, PostRevealStatus } from '@/types/dashboard';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Eye, EyeOff, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function RevealControl() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [posts, setPosts] = useState<PostRevealStatus[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);

  // Confirm modal state
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    post: PostRevealStatus | null;
    action: 'reveal' | 'hide';
  }>({ open: false, post: null, action: 'reveal' });
  const [toggling, setToggling] = useState(false);

  // Toast state
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    experimentsAPI.getAll().then((data) => {
      setExperiments(data);
      const active = data.find((e) => e.status === 'active');
      if (active) setSelectedId(String(active.id));
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoadingPosts(true);
    revealAPI.getPostsStatus(Number(selectedId))
      .then(setPosts)
      .catch(console.error)
      .finally(() => setLoadingPosts(false));
  }, [selectedId]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const openConfirm = (post: PostRevealStatus, action: 'reveal' | 'hide') => {
    setConfirmModal({ open: true, post, action });
  };

  const handleToggle = async () => {
    if (!confirmModal.post) return;
    setToggling(true);
    try {
      const revealed = confirmModal.action === 'reveal';
      await revealAPI.toggleReveal(confirmModal.post.id, revealed);
      setPosts(prev =>
        prev.map(p =>
          p.id === confirmModal.post!.id
            ? { ...p, is_factcheck_revealed: revealed }
            : p
        )
      );
      showToast(
        revealed
          ? `✅ Fact-check revealed for "${confirmModal.post.title}"`
          : `🔒 Fact-check hidden for "${confirmModal.post.title}"`
      );
    } catch (err) {
      console.error('Failed to toggle reveal', err);
      showToast('❌ Failed. Please try again.');
    } finally {
      setToggling(false);
      setConfirmModal({ open: false, post: null, action: 'reveal' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-card border border-border rounded-lg px-4 py-3 shadow-lg text-sm text-foreground animate-in slide-in-from-bottom-2">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Reveal Fact-Check</h2>
          <p className="text-sm text-muted-foreground">
            Control when participants see the truth about each post
          </p>
        </div>
        <Select value={selectedId} onValueChange={setSelectedId}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Select experiment..." />
          </SelectTrigger>
          <SelectContent>
            {experiments.map((e) => (
              <SelectItem key={e.id} value={String(e.id)}>
                #{e.id} — {e.post_title.slice(0, 25)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Posts */}
      {!selectedId ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center text-muted-foreground">
            Select an experiment to manage fact-check reveals.
          </CardContent>
        </Card>
      ) : loadingPosts ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center text-muted-foreground">
            Loading posts...
          </CardContent>
        </Card>
      ) : posts.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center text-muted-foreground">
            No posts in this experiment yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id} className={cn(
              'border bg-card transition-colors',
              post.is_factcheck_revealed
                ? 'border-green-500/30'
                : 'border-border'
            )}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-base text-foreground">{post.title}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      {post.is_true ? (
                        <span className="flex items-center gap-1 text-xs text-green-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> True Information
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-red-400">
                          <XCircle className="h-3.5 w-3.5" /> False Rumor
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full font-medium',
                      post.is_factcheck_revealed
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-muted text-muted-foreground'
                    )}>
                      {post.is_factcheck_revealed ? 'Revealed' : 'Hidden'}
                    </span>
                    {post.is_factcheck_revealed ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openConfirm(post, 'hide')}
                      >
                        <EyeOff className="h-4 w-4 mr-1.5" />
                        Hide
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => openConfirm(post, 'reveal')}
                      >
                        <Eye className="h-4 w-4 mr-1.5" />
                        Reveal
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground italic">
                  Fact-check: {post.factcheck_content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Confirm Modal */}
      <Dialog
        open={confirmModal.open}
        onOpenChange={(open) => !open && setConfirmModal(c => ({ ...c, open: false }))}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {confirmModal.action === 'reveal' ? 'Reveal Fact-Check?' : 'Hide Fact-Check?'}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {confirmModal.action === 'reveal'
              ? `This will immediately show the fact-check to ALL participants for "${confirmModal.post?.title}". This action cannot be easily undone.`
              : `This will hide the fact-check from all participants for "${confirmModal.post?.title}".`}
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmModal(c => ({ ...c, open: false }))}
            >
              Cancel
            </Button>
            <Button onClick={handleToggle} disabled={toggling}>
              {toggling
                ? 'Processing...'
                : confirmModal.action === 'reveal'
                ? 'Yes, Reveal Now'
                : 'Yes, Hide Now'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

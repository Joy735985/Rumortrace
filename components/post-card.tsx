'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ThumbsUp, Share2, Eye, EyeOff, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { postsAPI, type Post } from '@/lib/api';
import { cn } from '@/lib/utils';

interface PostCardProps {
  post: Post;
  onInteraction?: () => void;
}

export function PostCard({ post, onInteraction }: PostCardProps) {
  const [isSharing, setIsSharing] = useState(false);
  const [isReacting, setIsReacting] = useState(false);
  const [isLoadingFactCheck, setIsLoadingFactCheck] = useState(false);
  const [showFactCheckDialog, setShowFactCheckDialog] = useState(false);
  const [factCheckContent, setFactCheckContent] = useState<string | null>(null);
  const [localPost, setLocalPost] = useState(post);

  const handleShare = async () => {
    if (localPost.user_has_shared || isSharing) return;
    
    setIsSharing(true);
    try {
      await postsAPI.sharePost(post.id);
      setLocalPost(prev => ({
        ...prev,
        share_count: prev.share_count + 1,
        user_has_shared: true,
      }));
      onInteraction?.();
    } catch (error) {
      console.error('Failed to share post:', error);
    } finally {
      setIsSharing(false);
    }
  };

  const handleReact = async () => {
    if (localPost.user_has_reacted || isReacting) return;
    
    setIsReacting(true);
    try {
      await postsAPI.reactToPost(post.id);
      setLocalPost(prev => ({
        ...prev,
        react_count: prev.react_count + 1,
        user_has_reacted: true,
      }));
      onInteraction?.();
    } catch (error) {
      console.error('Failed to react to post:', error);
    } finally {
      setIsReacting(false);
    }
  };

  const handleViewFactCheck = async () => {
    if (!localPost.is_factcheck_revealed) return;
    
    setIsLoadingFactCheck(true);
    try {
      const data = await postsAPI.getFactCheck(post.id);
      setFactCheckContent(data.factcheck_content);
      setLocalPost(prev => ({
        ...prev,
        user_has_viewed_factcheck: true,
      }));
      setShowFactCheckDialog(true);
      onInteraction?.();
    } catch (error) {
      console.error('Failed to load fact-check:', error);
    } finally {
      setIsLoadingFactCheck(false);
    }
  };

  const getInfoTypeBadge = () => {
    const type = localPost.experiment?.information_type;
    if (!type) return null;
    
    const badges: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      'true_neutral': { label: 'Information', variant: 'secondary' },
      'true_charged': { label: 'Breaking News', variant: 'default' },
      'false_neutral': { label: 'Information', variant: 'secondary' },
      'false_charged': { label: 'Breaking News', variant: 'default' },
    };
    
    const badge = badges[type];
    return badge ? <Badge variant={badge.variant}>{badge.label}</Badge> : null;
  };

  return (
    <>
      <Card className="border-border bg-card transition-shadow hover:shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold leading-tight text-foreground">
                {localPost.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(localPost.created_at), { addSuffix: true })}
              </p>
            </div>
            {getInfoTypeBadge()}
          </div>
        </CardHeader>
        
        <CardContent className="pb-3">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            {localPost.content}
          </p>
          
          {/* Engagement Stats */}
          <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5" />
              {localPost.react_count} {localPost.react_count === 1 ? 'reaction' : 'reactions'}
            </span>
            <span className="flex items-center gap-1">
              <Share2 className="h-3.5 w-3.5" />
              {localPost.share_count} {localPost.share_count === 1 ? 'share' : 'shares'}
            </span>
          </div>
        </CardContent>
        
        <CardFooter className="border-t border-border pt-3">
          <div className="flex w-full items-center justify-between gap-2">
            {/* React Button */}
            <Button
              variant={localPost.user_has_reacted ? 'default' : 'outline'}
              size="sm"
              onClick={handleReact}
              disabled={localPost.user_has_reacted || isReacting}
              className={cn(
                'flex-1',
                localPost.user_has_reacted && 'bg-accent text-accent-foreground'
              )}
            >
              {isReacting ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <ThumbsUp className={cn('mr-1.5 h-4 w-4', localPost.user_has_reacted && 'fill-current')} />
              )}
              {localPost.user_has_reacted ? 'Reacted' : 'React'}
            </Button>
            
            {/* Share Button */}
            <Button
              variant={localPost.user_has_shared ? 'default' : 'outline'}
              size="sm"
              onClick={handleShare}
              disabled={localPost.user_has_shared || isSharing}
              className={cn(
                'flex-1',
                localPost.user_has_shared && 'bg-primary text-primary-foreground'
              )}
            >
              {isSharing ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <Share2 className={cn('mr-1.5 h-4 w-4', localPost.user_has_shared && 'fill-current')} />
              )}
              {localPost.user_has_shared ? 'Shared' : 'Share'}
            </Button>
            
            {/* Fact-Check Button - Only visible when admin reveals it */}
            {localPost.is_factcheck_revealed && (
              <Button
                variant={localPost.user_has_viewed_factcheck ? 'secondary' : 'outline'}
                size="sm"
                onClick={handleViewFactCheck}
                disabled={isLoadingFactCheck}
                className="flex-1"
              >
                {isLoadingFactCheck ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : localPost.user_has_viewed_factcheck ? (
                  <Eye className="mr-1.5 h-4 w-4" />
                ) : (
                  <EyeOff className="mr-1.5 h-4 w-4" />
                )}
                Fact-Check
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>

      {/* Fact-Check Dialog */}
      <Dialog open={showFactCheckDialog} onOpenChange={setShowFactCheckDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {localPost.experiment?.information_type?.startsWith('true') ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Verified Information
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Fact-Check Alert
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              Regarding: &quot;{localPost.title}&quot;
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm leading-relaxed text-foreground">
              {factCheckContent || localPost.factcheck_content || 'No fact-check information available.'}
            </p>
            {localPost.experiment?.information_type?.startsWith('false') && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                <p className="text-xs text-destructive">
                  This information has been identified as potentially misleading or false. 
                  Please consider this before sharing further.
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

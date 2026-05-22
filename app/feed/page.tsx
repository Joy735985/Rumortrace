'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { PostCard } from '@/components/post-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { postsAPI, type Post } from '@/lib/api';
import { RefreshCw, Inbox, AlertCircle } from 'lucide-react';

// Mock posts for demonstration when backend is not connected
const MOCK_POSTS: Post[] = [
  {
    id: 1,
    title: 'Breaking: New Study Shows Social Media Usage Patterns',
    content: 'A recent study conducted by researchers at a leading university has revealed surprising patterns in how people consume and share information on social media platforms. The study suggests that users are more likely to share content that aligns with their existing beliefs without verifying the source.',
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
    share_count: 42,
    react_count: 156,
    is_factcheck_revealed: false,
    factcheck_content: 'This information is based on preliminary research and has been peer-reviewed.',
    user_has_shared: false,
    user_has_reacted: false,
    user_has_viewed_factcheck: false,
    experiment: {
      id: 1,
      name: 'Experiment A1',
      information_type: 'true_neutral',
    },
  },
  {
    id: 2,
    title: 'Scientists Discover New Treatment Method',
    content: 'Medical researchers announce a breakthrough in treatment methods that could revolutionize healthcare. The new approach shows promising results in early trials, though experts caution that more research is needed before widespread adoption.',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    share_count: 89,
    react_count: 312,
    is_factcheck_revealed: true,
    factcheck_content: 'VERIFIED: This study has been published in a peer-reviewed journal and the claims are accurate based on the research data.',
    user_has_shared: false,
    user_has_reacted: false,
    user_has_viewed_factcheck: false,
    experiment: {
      id: 1,
      name: 'Experiment A1',
      information_type: 'true_charged',
    },
  },
  {
    id: 3,
    title: 'Viral Claim About Technology Companies',
    content: 'A viral message circulating on social media claims that major technology companies are planning significant changes that will affect millions of users. The message urges people to share this information widely before it gets removed.',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
    share_count: 234,
    react_count: 567,
    is_factcheck_revealed: true,
    factcheck_content: 'MISLEADING: This claim contains several inaccuracies. No credible sources confirm these allegations, and the original claim appears to have originated from an unreliable source.',
    user_has_shared: false,
    user_has_reacted: false,
    user_has_viewed_factcheck: false,
    experiment: {
      id: 2,
      name: 'Experiment B1',
      information_type: 'false_charged',
    },
  },
  {
    id: 4,
    title: 'Local Community Initiative Shows Positive Results',
    content: 'A community-driven initiative in the local area has reported positive outcomes after six months of implementation. Volunteers and organizers say the project has exceeded expectations and they plan to expand it to neighboring areas.',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
    share_count: 28,
    react_count: 94,
    is_factcheck_revealed: false,
    factcheck_content: 'This is accurate information based on local reports.',
    user_has_shared: false,
    user_has_reacted: false,
    user_has_viewed_factcheck: false,
    experiment: {
      id: 1,
      name: 'Experiment A1',
      information_type: 'true_neutral',
    },
  },
];

function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="border-border bg-card">
          <CardHeader className="pb-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-3 w-24" />
          </CardHeader>
          <CardContent className="space-y-2 pb-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
          <div className="flex gap-2 border-t border-border p-4">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 flex-1" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useMockData, setUseMockData] = useState(false);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await postsAPI.getUserFeed();
      setPosts(data);
      setUseMockData(false);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      // Use mock data when backend is not available
      setPosts(MOCK_POSTS);
      setUseMockData(true);
      setError('Backend not connected. Showing demo data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleRefresh = () => {
    fetchPosts();
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background py-8">
        <div className="mx-auto max-w-2xl px-4">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Social Feed</h1>
              <p className="text-sm text-muted-foreground">
                Interact with posts in the research environment
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          {/* Backend Status Banner */}
          {useMockData && (
            <Card className="mb-6 border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
              <CardContent className="flex items-center gap-3 py-3">
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                    Demo Mode Active
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    Connect your Django backend to see real data. Currently showing sample posts.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Feed Content */}
          {isLoading ? (
            <FeedSkeleton />
          ) : posts.length === 0 ? (
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Inbox className="h-5 w-5 text-muted-foreground" />
                  No Posts Yet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Your feed is empty. Posts will appear here once an experiment is started
                  and you are assigned to a participant group.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onInteraction={handleRefresh}
                />
              ))}
            </div>
          )}

          {/* Research Notice */}
          <Card className="mt-8 border-border bg-secondary/30">
            <CardContent className="py-4">
              <p className="text-center text-xs text-muted-foreground">
                This feed is part of a controlled research environment. 
                Your interactions are being recorded for academic research purposes.
                All data is anonymized and handled according to ethical guidelines.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}

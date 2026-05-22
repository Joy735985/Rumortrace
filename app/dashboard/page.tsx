'use client';

import { useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExperimentList } from '@/components/dashboard/experiment-list';
import { LiveMonitor } from '@/components/dashboard/live-monitor';
import { ParticipantList } from '@/components/dashboard/participant-list';
import { RevealControl } from '@/components/dashboard/reveal-control';
import { LayoutDashboard, Activity, Users, Eye } from 'lucide-react';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('experiments');

  return (
    <ProtectedRoute adminOnly>
      <div className="min-h-screen bg-background py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <LayoutDashboard className="h-6 w-6 text-primary" />
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage experiments and monitor rumor propagation in real-time
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 grid w-full grid-cols-4 lg:w-auto lg:grid-cols-none lg:flex">
              <TabsTrigger value="experiments" className="flex items-center gap-2">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Experiments</span>
              </TabsTrigger>
              <TabsTrigger value="monitor" className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                <span className="hidden sm:inline">Live Monitor</span>
              </TabsTrigger>
              <TabsTrigger value="participants" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Participants</span>
              </TabsTrigger>
              <TabsTrigger value="reveal" className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Reveal Control</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="experiments">
              <ExperimentList />
            </TabsContent>
            <TabsContent value="monitor">
              <LiveMonitor />
            </TabsContent>
            <TabsContent value="participants">
              <ParticipantList />
            </TabsContent>
            <TabsContent value="reveal">
              <RevealControl />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  );
}

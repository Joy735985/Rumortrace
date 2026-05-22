import api from '@/lib/api';
import type {
  Experiment,
  LiveStats,
  ShareTimeline,
  Participant,
  PostRevealStatus,
  InformationType,
  ParticipantGroup,
} from '@/types/dashboard';

export const experimentsAPI = {
  // Get all experiments
  getAll: async (): Promise<Experiment[]> => {
    const response = await api.get('/experiments/');
    return response.data;
  },

  // Create a new experiment
  create: async (data: {
    information_type: InformationType;
    participant_group: ParticipantGroup;
    seed_user_id: number;
    post_id: number;
  }): Promise<Experiment> => {
    const response = await api.post('/experiments/', data);
    return response.data;
  },

  // Stop an experiment
  stop: async (id: number): Promise<void> => {
    await api.patch(`/experiments/${id}/stop/`);
  },

  // Get live stats for an experiment
  getLiveStats: async (id: number): Promise<LiveStats> => {
    const response = await api.get(`/experiments/${id}/livestats/`);
    return response.data;
  },

  // Get share timeline for chart
  getShareTimeline: async (id: number): Promise<ShareTimeline[]> => {
    const response = await api.get(`/experiments/${id}/sharetimeline/`);
    return response.data.timeline;
  },
};

export const participantsAPI = {
  // Get all participants with stats
  getAll: async (): Promise<Participant[]> => {
    const response = await api.get('/participants/');
    return response.data;
  },

  // Export as CSV
  exportCSV: (participants: Participant[]) => {
    const headers = [
      'ID', 'Label', 'Education', 'Location', 
      'Digital Literacy', 'Group', 'Total Shares', 'Total Reacts'
    ];
    const rows = participants.map(p => [
      p.id, p.label, p.education_level, p.location_type,
      p.digital_literacy, p.participant_group, p.total_shares, p.total_reacts
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rumortrace_participants.csv';
    a.click();
    URL.revokeObjectURL(url);
  },
};

export const revealAPI = {
  // Get all posts with reveal status for an experiment
  getPostsStatus: async (experimentId: number): Promise<PostRevealStatus[]> => {
    const response = await api.get(`/experiments/${experimentId}/posts/`);
    return response.data;
  },

  // Reveal or hide fact-check for a post
  toggleReveal: async (postId: number, revealed: boolean): Promise<void> => {
    await api.patch(`/posts/${postId}/reveal/`, { revealed });
  },
};

// Get available seed users and posts for experiment creation
export const adminAPI = {
  getSeedUsers: async () => {
    const response = await api.get('/admin/users/');
    return response.data;
  },
  getAvailablePosts: async () => {
    const response = await api.get('/admin/posts/');
    return response.data;
  },
};
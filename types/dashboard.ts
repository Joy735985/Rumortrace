// Dashboard TypeScript Interfaces

export type InformationType =
  | 'true_neutral'
  | 'true_charged'
  | 'false_neutral'
  | 'false_charged';

export type ParticipantGroup = 'A' | 'B' | 'C';
export type ExperimentStatus = 'active' | 'completed';

export interface Experiment {
  id: number;
  information_type: InformationType;
  participant_group: ParticipantGroup;
  status: ExperimentStatus;
  start_time: string;
  end_time: string | null;
  seed_user: number;
  seed_user_label: string;
  post: number;
  post_title: string;
}

export interface LiveStats {
  total_shares: number;
  total_reacts: number;
  factcheck_views: number;
  propagation_speed: number;
  active_users: number;
}

export interface ShareTimeline {
  minute: number;
  cumulative_shares: number;
}

export interface Participant {
  id: number;
  label: string;
  full_name: string;
  education_level: string;
  location_type: string;
  digital_literacy: number;
  participant_group: ParticipantGroup;
  total_shares: number;
  total_reacts: number;
  joined_at: string;
}

export interface PostRevealStatus {
  id: number;
  title: string;
  is_factcheck_revealed: boolean;
  factcheck_content: string;
  is_true: boolean;
}

export const INFO_TYPE_LABELS: Record<InformationType, string> = {
  true_neutral: '✅ True — Neutral',
  true_charged: '✅ True — Socially Charged',
  false_neutral: '❌ False — Neutral',
  false_charged: '❌ False — Socially Charged',
};

export const INFO_TYPE_COLORS: Record<InformationType, string> = {
  true_neutral: 'bg-green-500/10 text-green-400 border-green-500/20',
  true_charged: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  false_neutral: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  false_charged: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export const GROUP_LABELS: Record<ParticipantGroup, string> = {
  A: 'Group A — Urban / High Digital Literacy',
  B: 'Group B — Mixed Background',
  C: 'Group C — Rural / Lower Digital Literacy',
};

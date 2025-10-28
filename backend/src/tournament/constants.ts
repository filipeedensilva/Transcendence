export const TOURNAMENT_STATUSES = ['open', 'in_progress', 'closed'] as const;
export type TournamentStatus = (typeof TOURNAMENT_STATUSES)[number];

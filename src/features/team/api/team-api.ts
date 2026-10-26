// src/features/team/api/team-api.ts
import { RealTeamApi } from '@/infrastructure/api/adapters/real/real-team-api';
import type { TeamApi } from './team-api.contract';

export const teamApi: TeamApi = new RealTeamApi();

import type { CaseStatus, CrimeType, DifficultyLevel } from '../constants/crimeTypes';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  stats: {
    casesPlayed: number;
    casesSolved: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: UserProfile;
  tokens: AuthTokens;
}

export interface Victim {
  name: string;
  description: string;
  age?: number;
}

export interface TimelineEvent {
  time: string;
  event: string;
  isPublic: boolean;
}

export interface CaseResolution {
  accusedSuspectId: string;
  score: number;
  report: string;
  solvedAt: string;
  isCorrect: boolean;
}

export interface CaseSummary {
  id: string;
  userId: string;
  title: string;
  crimeType: CrimeType;
  victim: Victim;
  timeline: TimelineEvent[];
  motives: string[];
  status: CaseStatus;
  difficulty: DifficultyLevel;
  resolution?: CaseResolution;
  createdAt: string;
  updatedAt: string;
}

export interface Relationship {
  targetName: string;
  relation: string;
}

export interface Alibi {
  claim: string;
}

export interface Secret {
  content: string;
  revealCondition: string;
  revealed: boolean;
}

export interface SuspectProfile {
  id: string;
  caseId: string;
  name: string;
  age?: number;
  occupation: string;
  background: string;
  relationships: Relationship[];
  alibi: Alibi;
  secrets: Secret[];
  emotionalState: string;
  personality: string;
  createdAt: string;
  updatedAt: string;
}

export interface WitnessProfile {
  id: string;
  caseId: string;
  name: string;
  age?: number;
  occupation: string;
  background: string;
  relationships: Relationship[];
  alibi: Alibi;
  secrets: Secret[];
  emotionalState: string;
  personality: string;
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceItem {
  id: string;
  caseId: string;
  title: string;
  description: string;
  type: string;
  location: string;
  discovered: boolean;
  linkedSuspectIds: string[];
  significance: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessage {
  role: 'player' | 'npc' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    emotionalShift?: string;
    clueRevealed?: string;
  };
}

export interface ConversationHistory {
  id: string;
  caseId: string;
  npcId: string;
  npcType: 'suspect' | 'witness';
  messages: ConversationMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface SuspectSummary {
  suspectId: string;
  summary: string;
}

export interface Contradiction {
  description: string;
  involvedIds: string[];
}

export interface NotebookData {
  id: string;
  caseId: string;
  suspectSummaries: SuspectSummary[];
  keyClues: string[];
  contradictions: Contradiction[];
  timelineNotes: string[];
  playerNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResolutionResult {
  accusedSuspectId: string;
  actualCulpritId: string;
  isCorrect: boolean;
  score: number;
  report: string;
  breakdown?: {
    evidenceScore: number;
    logicScore: number;
    culpritScore: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

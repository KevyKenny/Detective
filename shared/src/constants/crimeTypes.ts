export const CRIME_TYPES = [
  'Murder',
  'Kidnapping',
  'Theft',
  'Missing Person',
  'Corporate Espionage',
  'Cyber Crime',
] as const;

export type CrimeType = (typeof CRIME_TYPES)[number];

export const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'] as const;
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export const CASE_STATUSES = ['active', 'solved', 'failed'] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

export const EMOTIONAL_STATES = ['calm', 'nervous', 'defensive', 'cooperative'] as const;
export type EmotionalState = (typeof EMOTIONAL_STATES)[number];

export const EVIDENCE_TYPES = ['physical', 'digital', 'testimonial', 'forensic'] as const;
export type EvidenceType = (typeof EVIDENCE_TYPES)[number];

export const EVIDENCE_SIGNIFICANCE = ['low', 'medium', 'high', 'critical'] as const;
export type EvidenceSignificance = (typeof EVIDENCE_SIGNIFICANCE)[number];

export const NPC_TYPES = ['suspect', 'witness'] as const;
export type NpcType = (typeof NPC_TYPES)[number];

export const MESSAGE_ROLES = ['player', 'npc', 'system'] as const;
export type MessageRole = (typeof MESSAGE_ROLES)[number];

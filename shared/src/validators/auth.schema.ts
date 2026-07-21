import { z } from 'zod';
import { CRIME_TYPES, DIFFICULTY_LEVELS } from '../constants/crimeTypes';
import { GAME_CONFIG } from '../constants/gameConfig';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(2, 'Display name must be at least 2 characters').max(50),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const createCaseSchema = z.object({
  crimeType: z.enum(CRIME_TYPES as unknown as [string, ...string[]]),
  difficulty: z.enum(DIFFICULTY_LEVELS as unknown as [string, ...string[]]).default('medium'),
});

export const sendMessageSchema = z.object({
  message: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(GAME_CONFIG.MAX_INTERROGATION_MESSAGE_LENGTH, 'Message too long'),
});

export const updateNotebookSchema = z.object({
  playerNotes: z.string().max(5000).optional(),
});

export const submitAccusationSchema = z.object({
  accusedSuspectId: z.string().min(1, 'Suspect ID is required'),
  reasoning: z.string().max(2000).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type CreateCaseInput = z.infer<typeof createCaseSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type UpdateNotebookInput = z.infer<typeof updateNotebookSchema>;
export type SubmitAccusationInput = z.infer<typeof submitAccusationSchema>;

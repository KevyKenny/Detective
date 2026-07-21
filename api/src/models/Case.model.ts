import mongoose, { Document, Schema, Types } from 'mongoose';
import { CRIME_TYPES, CASE_STATUSES, DIFFICULTY_LEVELS } from '@detective/shared';

export interface ICase extends Document {
  userId: Types.ObjectId;
  title: string;
  crimeType: string;
  victim: { name: string; description: string; age?: number };
  timeline: { time: string; event: string; isPublic: boolean }[];
  motives: string[];
  hiddenSecrets: string[];
  culpritId?: Types.ObjectId;
  status: string;
  difficulty: string;
  resolution?: {
    accusedSuspectId: Types.ObjectId;
    score: number;
    report: string;
    solvedAt: Date;
    isCorrect: boolean;
    breakdown?: {
      evidenceScore: number;
      logicScore: number;
      culpritScore: number;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

const caseSchema = new Schema<ICase>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    crimeType: { type: String, enum: CRIME_TYPES, required: true },
    victim: {
      name: { type: String, required: true },
      description: { type: String, required: true },
      age: { type: Number },
    },
    timeline: [
      {
        time: { type: String, required: true },
        event: { type: String, required: true },
        isPublic: { type: Boolean, default: true },
      },
    ],
    motives: [{ type: String }],
    hiddenSecrets: [{ type: String }],
    culpritId: { type: Schema.Types.ObjectId, ref: 'Suspect' },
    status: { type: String, enum: CASE_STATUSES, default: 'active', index: true },
    difficulty: { type: String, enum: DIFFICULTY_LEVELS, default: 'medium' },
    resolution: {
      accusedSuspectId: { type: Schema.Types.ObjectId, ref: 'Suspect' },
      score: { type: Number },
      report: { type: String },
      solvedAt: { type: Date },
      isCorrect: { type: Boolean },
      breakdown: {
        evidenceScore: { type: Number },
        logicScore: { type: Number },
        culpritScore: { type: Number },
      },
    },
  },
  { timestamps: true },
);

caseSchema.index({ userId: 1, status: 1 });
caseSchema.index({ createdAt: -1 });

export const Case = mongoose.model<ICase>('Case', caseSchema);

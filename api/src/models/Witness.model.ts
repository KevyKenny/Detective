import mongoose, { Document, Schema, Types } from 'mongoose';
import { EMOTIONAL_STATES } from '@detective/shared';

export interface IWitness extends Document {
  caseId: Types.ObjectId;
  name: string;
  age?: number;
  occupation: string;
  background: string;
  relationships: { targetName: string; relation: string }[];
  alibi: { claim: string; isTrue: boolean; verifiedAt?: Date };
  secrets: { content: string; revealCondition: string; revealed: boolean }[];
  emotionalState: string;
  knowledgeLimits: string[];
  personality: string;
  lieProbability: number;
  createdAt: Date;
  updatedAt: Date;
}

const witnessSchema = new Schema<IWitness>(
  {
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number },
    occupation: { type: String, required: true },
    background: { type: String, required: true },
    relationships: [
      {
        targetName: { type: String, required: true },
        relation: { type: String, required: true },
      },
    ],
    alibi: {
      claim: { type: String, required: true },
      isTrue: { type: Boolean, required: true },
      verifiedAt: { type: Date },
    },
    secrets: [
      {
        content: { type: String, required: true },
        revealCondition: { type: String, required: true },
        revealed: { type: Boolean, default: false },
      },
    ],
    emotionalState: { type: String, enum: EMOTIONAL_STATES, default: 'calm' },
    knowledgeLimits: [{ type: String }],
    personality: { type: String, required: true },
    lieProbability: { type: Number, min: 0, max: 1, default: 0.1 },
  },
  { timestamps: true },
);

witnessSchema.index({ caseId: 1, name: 1 });

export const Witness = mongoose.model<IWitness>('Witness', witnessSchema);

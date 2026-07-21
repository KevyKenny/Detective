import mongoose, { Document, Schema, Types } from 'mongoose';
import { NPC_TYPES } from '@detective/shared';

export interface IInterrogation extends Document {
  caseId: Types.ObjectId;
  npcId: Types.ObjectId;
  npcType: string;
  startedAt: Date;
  lastMessageAt?: Date;
  messageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const interrogationSchema = new Schema<IInterrogation>(
  {
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    npcId: { type: Schema.Types.ObjectId, required: true },
    npcType: { type: String, enum: NPC_TYPES, required: true },
    startedAt: { type: Date, default: Date.now },
    lastMessageAt: { type: Date },
    messageCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

interrogationSchema.index({ caseId: 1, npcId: 1 }, { unique: true });

export const Interrogation = mongoose.model<IInterrogation>('Interrogation', interrogationSchema);

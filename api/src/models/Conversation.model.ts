import mongoose, { Document, Schema, Types } from 'mongoose';
import { NPC_TYPES } from '@detective/shared';

export interface IConversation extends Document {
  caseId: Types.ObjectId;
  npcId: Types.ObjectId;
  npcType: string;
  messages: {
    role: string;
    content: string;
    timestamp: Date;
    metadata?: { emotionalShift?: string; clueRevealed?: string };
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    npcId: { type: Schema.Types.ObjectId, required: true, index: true },
    npcType: { type: String, enum: NPC_TYPES, required: true },
    messages: [
      {
        role: { type: String, enum: ['player', 'npc', 'system'], required: true },
        content: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        metadata: {
          emotionalShift: { type: String },
          clueRevealed: { type: String },
        },
      },
    ],
  },
  { timestamps: true },
);

conversationSchema.index({ caseId: 1, npcId: 1 }, { unique: true });

export const Conversation = mongoose.model<IConversation>('Conversation', conversationSchema);

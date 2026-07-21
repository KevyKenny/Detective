import mongoose, { Document, Schema, Types } from 'mongoose';
import { EVIDENCE_TYPES, EVIDENCE_SIGNIFICANCE } from '@detective/shared';

export interface IEvidence extends Document {
  caseId: Types.ObjectId;
  title: string;
  description: string;
  type: string;
  location: string;
  discovered: boolean;
  linkedSuspectIds: Types.ObjectId[];
  significance: string;
  createdAt: Date;
  updatedAt: Date;
}

const evidenceSchema = new Schema<IEvidence>(
  {
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: { type: String, enum: EVIDENCE_TYPES, required: true },
    location: { type: String, required: true },
    discovered: { type: Boolean, default: false, index: true },
    linkedSuspectIds: [{ type: Schema.Types.ObjectId, ref: 'Suspect' }],
    significance: { type: String, enum: EVIDENCE_SIGNIFICANCE, default: 'medium' },
  },
  { timestamps: true },
);

evidenceSchema.index({ caseId: 1, discovered: 1 });

export const Evidence = mongoose.model<IEvidence>('Evidence', evidenceSchema);

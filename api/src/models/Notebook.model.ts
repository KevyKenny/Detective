import mongoose, { Document, Schema, Types } from 'mongoose';

export interface INotebook extends Document {
  caseId: Types.ObjectId;
  suspectSummaries: { suspectId: Types.ObjectId; summary: string }[];
  keyClues: string[];
  contradictions: { description: string; involvedIds: Types.ObjectId[] }[];
  timelineNotes: string[];
  playerNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

const notebookSchema = new Schema<INotebook>(
  {
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, unique: true, index: true },
    suspectSummaries: [
      {
        suspectId: { type: Schema.Types.ObjectId, ref: 'Suspect', required: true },
        summary: { type: String, required: true },
      },
    ],
    keyClues: [{ type: String }],
    contradictions: [
      {
        description: { type: String, required: true },
        involvedIds: [{ type: Schema.Types.ObjectId }],
      },
    ],
    timelineNotes: [{ type: String }],
    playerNotes: { type: String, default: '' },
  },
  { timestamps: true },
);

export const Notebook = mongoose.model<INotebook>('Notebook', notebookSchema);

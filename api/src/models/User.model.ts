import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  displayName: string;
  refreshTokens: { token: string; expiresAt: Date }[];
  stats: { casesPlayed: number; casesSolved: number };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    displayName: { type: String, required: true, trim: true, maxlength: 50 },
    refreshTokens: [
      {
        token: { type: String, required: true },
        expiresAt: { type: Date, required: true },
      },
    ],
    stats: {
      casesPlayed: { type: Number, default: 0 },
      casesSolved: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>('User', userSchema);

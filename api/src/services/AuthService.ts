import { RegisterInput, LoginInput } from '@detective/shared';
import { userRepository } from '../repositories/UserRepository';
import { hashPassword, comparePassword } from '../utils/password';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
} from '../utils/jwt';
import { ApiError } from '../utils/ApiError';

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw new ApiError(409, 'Email already registered');

    const passwordHash = await hashPassword(input.password);
    const user = await userRepository.create({
      email: input.email,
      passwordHash,
      displayName: input.displayName,
    });

    const tokens = await this.generateTokens(user._id.toString(), user.email);
    return { user: this.formatUser(user), tokens };
  }

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);
    if (!user) throw new ApiError(401, 'Invalid credentials');

    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) throw new ApiError(401, 'Invalid credentials');

    const tokens = await this.generateTokens(user._id.toString(), user.email);
    return { user: this.formatUser(user), tokens };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      const user = await userRepository.findById(payload.userId);
      if (!user) throw new ApiError(401, 'Invalid refresh token');

      const stored = user.refreshTokens.find((t) => t.token === refreshToken);
      if (!stored || stored.expiresAt < new Date()) {
        throw new ApiError(401, 'Refresh token expired');
      }

      await userRepository.removeRefreshToken(user._id.toString(), refreshToken);
      const tokens = await this.generateTokens(user._id.toString(), user.email);
      return { user: this.formatUser(user), tokens };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(401, 'Invalid refresh token');
    }
  }

  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new ApiError(404, 'User not found');
    return this.formatUser(user);
  }

  private async generateTokens(userId: string, email: string) {
    const accessToken = signAccessToken({ userId, email });
    const refreshToken = signRefreshToken({ userId, email });
    await userRepository.addRefreshToken(userId, refreshToken, getRefreshTokenExpiry());
    return { accessToken, refreshToken };
  }

  private formatUser(user: {
    _id: { toString(): string };
    email: string;
    displayName: string;
    stats: { casesPlayed: number; casesSolved: number };
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: user._id.toString(),
      email: user.email,
      displayName: user.displayName,
      stats: user.stats,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}

export const authService = new AuthService();

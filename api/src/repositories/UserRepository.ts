import { User, IUser } from '../models/User.model';

export class UserRepository {
  async findByEmail(email: string): Promise<IUser | null> {
    return User.findOne({ email: email.toLowerCase() });
  }

  async findById(id: string): Promise<IUser | null> {
    return User.findById(id);
  }

  async create(data: { email: string; passwordHash: string; displayName: string }): Promise<IUser> {
    return User.create(data);
  }

  async addRefreshToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $push: { refreshTokens: { token, expiresAt } },
    });
  }

  async removeRefreshToken(userId: string, token: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: { token } },
    });
  }

  async incrementStats(userId: string, field: 'played' | 'solved'): Promise<void> {
    const key = field === 'played' ? 'stats.casesPlayed' : 'stats.casesSolved';
    await User.findByIdAndUpdate(userId, { $inc: { [key]: 1 } });
  }
}

export const userRepository = new UserRepository();

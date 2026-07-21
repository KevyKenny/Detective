import bcrypt from 'bcryptjs';
import { GAME_CONFIG } from '@detective/shared';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, GAME_CONFIG.BCRYPT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

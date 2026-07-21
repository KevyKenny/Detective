import { suspectRepository } from '../repositories/SuspectRepository';
import { caseRepository } from '../repositories/CaseRepository';
import { ApiError } from '../utils/ApiError';

export class SuspectService {
  async listSuspects(userId: string, caseId: string) {
    await this.verifyOwnership(userId, caseId);
    const suspects = await suspectRepository.findByCase(caseId);
    return suspects.map((s) => this.sanitize(s));
  }

  async getSuspect(userId: string, caseId: string, suspectId: string) {
    await this.verifyOwnership(userId, caseId);
    const suspect = await suspectRepository.findByIdAndCase(suspectId, caseId);
    if (!suspect) throw new ApiError(404, 'Suspect not found');
    return this.sanitize(suspect);
  }

  private async verifyOwnership(userId: string, caseId: string) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
  }

  private sanitize(suspect: { toObject(): Record<string, unknown>; _id: { toString(): string } }) {
    const obj = suspect.toObject();
    delete obj.isGuilty;
    if (obj.alibi && typeof obj.alibi === 'object') {
      delete (obj.alibi as Record<string, unknown>).isTrue;
    }
    return { ...obj, id: suspect._id.toString() };
  }
}

export const suspectService = new SuspectService();

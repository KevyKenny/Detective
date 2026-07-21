import { witnessRepository } from '../repositories/WitnessRepository';
import { caseRepository } from '../repositories/CaseRepository';
import { ApiError } from '../utils/ApiError';

export class WitnessService {
  async listWitnesses(userId: string, caseId: string) {
    await this.verifyOwnership(userId, caseId);
    const witnesses = await witnessRepository.findByCase(caseId);
    return witnesses.map((w) => this.sanitize(w));
  }

  async getWitness(userId: string, caseId: string, witnessId: string) {
    await this.verifyOwnership(userId, caseId);
    const witness = await witnessRepository.findByIdAndCase(witnessId, caseId);
    if (!witness) throw new ApiError(404, 'Witness not found');
    return this.sanitize(witness);
  }

  private async verifyOwnership(userId: string, caseId: string) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
  }

  private sanitize(witness: { toObject(): Record<string, unknown>; _id: { toString(): string } }) {
    const obj = witness.toObject();
    if (obj.alibi && typeof obj.alibi === 'object') {
      delete (obj.alibi as Record<string, unknown>).isTrue;
    }
    return { ...obj, id: witness._id.toString() };
  }
}

export const witnessService = new WitnessService();

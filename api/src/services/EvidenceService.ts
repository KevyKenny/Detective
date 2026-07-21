import { evidenceRepository } from '../repositories/EvidenceRepository';
import { caseRepository } from '../repositories/CaseRepository';
import { ApiError } from '../utils/ApiError';
import { mapDocument, mapDocuments } from '../utils/mapDocument';

export class EvidenceService {
  async listEvidence(userId: string, caseId: string) {
    await this.verifyOwnership(userId, caseId);
    const items = await evidenceRepository.findByCase(caseId);
    return mapDocuments(items);
  }

  async getEvidence(userId: string, caseId: string, evidenceId: string) {
    await this.verifyOwnership(userId, caseId);
    const evidence = await evidenceRepository.findByIdAndCase(evidenceId, caseId);
    if (!evidence) throw new ApiError(404, 'Evidence not found');
    return mapDocument(evidence);
  }

  async markDiscovered(userId: string, caseId: string, evidenceId: string) {
    await this.verifyOwnership(userId, caseId);
    const evidence = await evidenceRepository.markDiscovered(evidenceId, caseId);
    if (!evidence) throw new ApiError(404, 'Evidence not found');
    return mapDocument(evidence);
  }

  private async verifyOwnership(userId: string, caseId: string) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
  }
}

export const evidenceService = new EvidenceService();

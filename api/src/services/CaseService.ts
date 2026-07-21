import { CreateCaseInput } from '@detective/shared';
import { caseGeneratorService } from './ai/CaseGeneratorService';
import { caseRepository } from '../repositories/CaseRepository';
import { suspectRepository } from '../repositories/SuspectRepository';
import { witnessRepository } from '../repositories/WitnessRepository';
import { evidenceRepository } from '../repositories/EvidenceRepository';
import { notebookRepository } from '../repositories/NotebookRepository';
import { conversationRepository } from '../repositories/ConversationRepository';
import { interrogationRepository } from '../repositories/InterrogationRepository';
import { ApiError } from '../utils/ApiError';
import { mapDocument } from '../utils/mapDocument';

export class CaseService {
  async createCase(userId: string, input: CreateCaseInput) {
    return caseGeneratorService.generateCase(userId, input);
  }

  async listCases(userId: string) {
    const cases = await caseRepository.findByUser(userId);
    return cases.map((c) => this.sanitizeCase(c));
  }

  async getCase(userId: string, caseId: string) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
    return this.sanitizeCase(caseDoc);
  }

  async deleteCase(userId: string, caseId: string) {
    const deleted = await caseRepository.delete(caseId, userId);
    if (!deleted) throw new ApiError(404, 'Case not found');

    await Promise.all([
      suspectRepository.deleteByCase(caseId),
      witnessRepository.deleteByCase(caseId),
      evidenceRepository.deleteByCase(caseId),
      notebookRepository.deleteByCase(caseId),
      conversationRepository.deleteByCase(caseId),
      interrogationRepository.deleteByCase(caseId),
    ]);

    return { deleted: true };
  }

  private sanitizeCase(caseDoc: { toObject(): Record<string, unknown>; _id: { toString(): string } }) {
    const mapped = mapDocument(caseDoc);
    delete mapped.culpritId;
    delete mapped.hiddenSecrets;
    return mapped;
  }
}

export const caseService = new CaseService();

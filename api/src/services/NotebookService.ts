import { notebookRepository } from '../repositories/NotebookRepository';
import { caseRepository } from '../repositories/CaseRepository';
import { notebookGeneratorService } from './ai/NotebookGeneratorService';
import { ApiError } from '../utils/ApiError';

export class NotebookService {
  async getNotebook(userId: string, caseId: string) {
    await this.verifyOwnership(userId, caseId);
    const notebook = await notebookRepository.findByCase(caseId);
    if (!notebook) throw new ApiError(404, 'Notebook not found');
    return notebook;
  }

  async updatePlayerNotes(userId: string, caseId: string, playerNotes: string) {
    await this.verifyOwnership(userId, caseId);
    const notebook = await notebookRepository.update(caseId, { playerNotes });
    if (!notebook) throw new ApiError(404, 'Notebook not found');
    return notebook;
  }

  async refreshNotebook(userId: string, caseId: string) {
    return notebookGeneratorService.refreshNotebook(userId, caseId);
  }

  private async verifyOwnership(userId: string, caseId: string) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
  }
}

export const notebookService = new NotebookService();

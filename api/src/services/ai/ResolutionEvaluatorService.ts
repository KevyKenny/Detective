import { GAME_CONFIG } from '@detective/shared';
import { openAIService } from './OpenAIService';
import { buildResolutionPrompt } from '../../prompts/resolution.prompt';
import { caseRepository } from '../../repositories/CaseRepository';
import { suspectRepository } from '../../repositories/SuspectRepository';
import { evidenceRepository } from '../../repositories/EvidenceRepository';
import { notebookRepository } from '../../repositories/NotebookRepository';
import { userRepository } from '../../repositories/UserRepository';
import { ApiError } from '../../utils/ApiError';

export class ResolutionEvaluatorService {
  async submitAccusation(
    userId: string,
    caseId: string,
    accusedSuspectId: string,
    reasoning?: string,
  ) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
    if (caseDoc.status !== 'active') throw new ApiError(400, 'Case already resolved');

    const accused = await suspectRepository.findByIdAndCase(accusedSuspectId, caseId);
    if (!accused) throw new ApiError(404, 'Suspect not found');

    const culprit = caseDoc.culpritId
      ? await suspectRepository.findById(caseDoc.culpritId.toString())
      : null;

    const isCorrect = caseDoc.culpritId?.toString() === accusedSuspectId;

    const [evidence, notebook] = await Promise.all([
      evidenceRepository.findByCase(caseId),
      notebookRepository.findByCase(caseId),
    ]);

    const discoveredEvidence = evidence.filter((e) => e.discovered);
    const evidenceScore = evidence.length
      ? (discoveredEvidence.length / evidence.length) * 100
      : 0;

    const logicScore = notebook?.contradictions.length
      ? Math.min(notebook.contradictions.length * 25, 100)
      : 0;

    const culpritScore = isCorrect ? 100 : 0;

    const score = Math.round(
      evidenceScore * GAME_CONFIG.SCORE_WEIGHTS.evidence +
        logicScore * GAME_CONFIG.SCORE_WEIGHTS.logic +
        culpritScore * GAME_CONFIG.SCORE_WEIGHTS.culprit,
    );

    const prompt = buildResolutionPrompt({
      title: caseDoc.title,
      crimeType: caseDoc.crimeType,
      accusedName: accused.name,
      actualCulpritName: culprit?.name || 'Unknown',
      isCorrect,
      evidenceFound: discoveredEvidence.length,
      totalEvidence: evidence.length,
      contradictionsFound: notebook?.contradictions.length || 0,
      reasoning,
    });

    const raw = await openAIService.chatCompletion(
      'You are a crime report writer. Return only valid JSON.',
      prompt,
      { jsonMode: true },
    );
    const { report } = openAIService.parseJsonResponse<{ report: string }>(raw);

    const breakdown = {
      evidenceScore: Math.round(evidenceScore),
      logicScore: Math.round(logicScore),
      culpritScore,
    };

    await caseRepository.update(caseId, {
      status: isCorrect ? 'solved' : 'failed',
      resolution: {
        accusedSuspectId: accused._id,
        score,
        report,
        solvedAt: new Date(),
        isCorrect,
        breakdown,
      },
    });

    if (isCorrect) {
      await userRepository.incrementStats(userId, 'solved');
    }

    return {
      accusedSuspectId,
      actualCulpritId: caseDoc.culpritId?.toString() || '',
      isCorrect,
      score,
      report,
      breakdown,
    };
  }

  async getResult(userId: string, caseId: string) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
    if (!caseDoc.resolution) throw new ApiError(400, 'Case not yet resolved');

    const { resolution } = caseDoc;
    const breakdown = resolution.breakdown ?? {
      evidenceScore: 0,
      logicScore: 0,
      culpritScore: resolution.isCorrect ? 100 : 0,
    };

    return {
      accusedSuspectId: resolution.accusedSuspectId.toString(),
      actualCulpritId: caseDoc.culpritId?.toString() || '',
      isCorrect: resolution.isCorrect,
      score: resolution.score,
      report: resolution.report,
      breakdown,
      status: caseDoc.status,
    };
  }
}

export const resolutionEvaluatorService = new ResolutionEvaluatorService();

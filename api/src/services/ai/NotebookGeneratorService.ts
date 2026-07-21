import { openAIService } from './OpenAIService';
import { buildNotebookPrompt } from '../../prompts/notebook.prompt';
import { caseRepository } from '../../repositories/CaseRepository';
import { suspectRepository } from '../../repositories/SuspectRepository';
import { evidenceRepository } from '../../repositories/EvidenceRepository';
import { conversationRepository } from '../../repositories/ConversationRepository';
import { notebookRepository } from '../../repositories/NotebookRepository';
import { ApiError } from '../../utils/ApiError';

interface NotebookAIResponse {
  suspectSummaries: { suspectName: string; summary: string }[];
  keyClues: string[];
  contradictions: { description: string; involvedNames: string[] }[];
  timelineNotes: string[];
}

export class NotebookGeneratorService {
  async refreshNotebook(userId: string, caseId: string) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');

    const [suspects, evidence, conversations] = await Promise.all([
      suspectRepository.findByCase(caseId),
      evidenceRepository.findByCase(caseId),
      conversationRepository.findByNpc(caseId, ''),
    ]);

    const allConversations = await Promise.all(
      suspects.map(async (s) => {
        const conv = await conversationRepository.findByNpc(caseId, s._id.toString());
        return {
          npcName: s.name,
          messages: conv?.messages.filter((m) => m.role !== 'system').map((m) => m.content) || [],
        };
      }),
    );

    const prompt = buildNotebookPrompt({
      title: caseDoc.title,
      crimeType: caseDoc.crimeType,
      timeline: caseDoc.timeline,
      suspects: suspects.map((s) => ({
        name: s.name,
        background: s.background,
        alibi: s.alibi.claim,
      })),
      evidence: evidence.map((e) => ({
        title: e.title,
        description: e.description,
        discovered: e.discovered,
      })),
      conversations: allConversations,
    });

    const raw = await openAIService.chatCompletion(
      'You are a detective notebook assistant. Return only valid JSON.',
      prompt,
      { jsonMode: true },
    );
    const generated = openAIService.parseJsonResponse<NotebookAIResponse>(raw);

    const suspectNameMap = new Map(suspects.map((s) => [s.name, s._id]));

    const updated = await notebookRepository.update(caseId, {
      suspectSummaries: generated.suspectSummaries.map((ss) => ({
        suspectId: suspectNameMap.get(ss.suspectName) || suspects[0]._id,
        summary: ss.summary,
      })),
      keyClues: generated.keyClues,
      contradictions: generated.contradictions.map((c) => ({
        description: c.description,
        involvedIds: c.involvedNames
          .map((name) => suspectNameMap.get(name))
          .filter(Boolean) as typeof suspects[0]['_id'][],
      })),
      timelineNotes: generated.timelineNotes,
    });

    return updated;
  }
}

export const notebookGeneratorService = new NotebookGeneratorService();

import { GAME_CONFIG } from '@detective/shared';
import { openAIService } from './OpenAIService';
import { buildInterrogationSystemPrompt } from '../../prompts/interrogation.prompt';
import { caseRepository } from '../../repositories/CaseRepository';
import { suspectRepository } from '../../repositories/SuspectRepository';
import { witnessRepository } from '../../repositories/WitnessRepository';
import { conversationRepository } from '../../repositories/ConversationRepository';
import { interrogationRepository } from '../../repositories/InterrogationRepository';
import { ApiError } from '../../utils/ApiError';

export class InterrogationEngineService {
  async startInterrogation(userId: string, caseId: string, npcId: string, npcType: string) {
    await this.verifyCaseOwnership(userId, caseId);
    const npc = await this.getNpc(npcId, caseId, npcType);

    const interrogation = await interrogationRepository.findOrCreate(caseId, npcId, npcType);
    const conversation = await conversationRepository.findOrCreate(caseId, npcId, npcType);

    if (conversation.messages.length === 0) {
      const greeting = `*${npc.name} looks up as you enter.* "Detective. I've been expecting your questions."`;
      await conversationRepository.addMessage(caseId, npcId, {
        role: 'system',
        content: greeting,
        timestamp: new Date(),
      });
    }

    const updated = await conversationRepository.findByNpc(caseId, npcId);
    return { interrogation, conversation: updated };
  }

  async sendMessage(
    userId: string,
    caseId: string,
    npcId: string,
    npcType: string,
    message: string,
  ) {
    await this.verifyCaseOwnership(userId, caseId);
    const caseDoc = await caseRepository.findById(caseId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
    if (caseDoc.status !== 'active') throw new ApiError(400, 'Case is no longer active');

    const npc = await this.getNpc(npcId, caseId, npcType);
    const conversation = await conversationRepository.findOrCreate(caseId, npcId, npcType);

    await conversationRepository.addMessage(caseId, npcId, {
      role: 'player',
      content: message,
      timestamp: new Date(),
    });

    const history = conversation.messages.slice(-GAME_CONFIG.MAX_CONVERSATION_HISTORY);
    const chatMessages = history.map((m) => ({
      role: (m.role === 'player' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: m.content,
    }));
    chatMessages.push({ role: 'user', content: message });

    const systemPrompt = buildInterrogationSystemPrompt(
      {
        name: npc.name,
        occupation: npc.occupation,
        background: npc.background,
        alibi: npc.alibi,
        secrets: npc.secrets,
        emotionalState: npc.emotionalState,
        knowledgeLimits: npc.knowledgeLimits,
        personality: npc.personality,
        lieProbability: npc.lieProbability,
        isGuilty: 'isGuilty' in npc ? npc.isGuilty : false,
      },
      caseDoc.title,
      caseDoc.crimeType,
    );

    const npcResponse = await openAIService.chatWithHistory(systemPrompt, chatMessages);

    const metadata: { emotionalShift?: string; clueRevealed?: string } = {};
    if (npcResponse.includes('...') || npcResponse.toLowerCase().includes('nervous')) {
      metadata.emotionalShift = 'nervous';
    }

    await conversationRepository.addMessage(caseId, npcId, {
      role: 'npc',
      content: npcResponse,
      timestamp: new Date(),
      metadata,
    });

    await interrogationRepository.incrementMessageCount(caseId, npcId);

    const updated = await conversationRepository.findByNpc(caseId, npcId);
    return updated;
  }

  async getHistory(userId: string, caseId: string, npcId: string) {
    await this.verifyCaseOwnership(userId, caseId);
    const conversation = await conversationRepository.findByNpc(caseId, npcId);
    if (!conversation) {
      return { messages: [] };
    }
    return conversation;
  }

  private async verifyCaseOwnership(userId: string, caseId: string) {
    const caseDoc = await caseRepository.findByIdAndUser(caseId, userId);
    if (!caseDoc) throw new ApiError(404, 'Case not found');
  }

  private async getNpc(npcId: string, caseId: string, npcType: string) {
    if (npcType === 'suspect') {
      const suspect = await suspectRepository.findByIdAndCase(npcId, caseId);
      if (!suspect) throw new ApiError(404, 'Suspect not found');
      return suspect;
    }
    const witness = await witnessRepository.findByIdAndCase(npcId, caseId);
    if (!witness) throw new ApiError(404, 'Witness not found');
    return witness;
  }
}

export const interrogationEngineService = new InterrogationEngineService();

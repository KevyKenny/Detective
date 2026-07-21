import { Conversation, IConversation } from '../models/Conversation.model';

export class ConversationRepository {
  async findOrCreate(
    caseId: string,
    npcId: string,
    npcType: string,
  ): Promise<IConversation> {
    let conversation = await Conversation.findOne({ caseId, npcId });
    if (!conversation) {
      conversation = await Conversation.create({ caseId, npcId, npcType, messages: [] });
    }
    return conversation;
  }

  async addMessage(
    caseId: string,
    npcId: string,
    message: IConversation['messages'][0],
  ): Promise<IConversation | null> {
    return Conversation.findOneAndUpdate(
      { caseId, npcId },
      { $push: { messages: message } },
      { new: true },
    );
  }

  async findByNpc(caseId: string, npcId: string): Promise<IConversation | null> {
    return Conversation.findOne({ caseId, npcId });
  }

  async deleteByCase(caseId: string): Promise<void> {
    await Conversation.deleteMany({ caseId });
  }
}

export const conversationRepository = new ConversationRepository();

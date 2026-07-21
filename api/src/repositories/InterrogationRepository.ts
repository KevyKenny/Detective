import { Interrogation, IInterrogation } from '../models/Interrogation.model';

export class InterrogationRepository {
  async findOrCreate(
    caseId: string,
    npcId: string,
    npcType: string,
  ): Promise<IInterrogation> {
    let interrogation = await Interrogation.findOne({ caseId, npcId });
    if (!interrogation) {
      interrogation = await Interrogation.create({ caseId, npcId, npcType });
    }
    return interrogation;
  }

  async incrementMessageCount(caseId: string, npcId: string): Promise<void> {
    await Interrogation.findOneAndUpdate(
      { caseId, npcId },
      { $inc: { messageCount: 1 }, lastMessageAt: new Date() },
    );
  }

  async deleteByCase(caseId: string): Promise<void> {
    await Interrogation.deleteMany({ caseId });
  }
}

export const interrogationRepository = new InterrogationRepository();

import { Evidence, IEvidence } from '../models/Evidence.model';

export class EvidenceRepository {
  async createMany(data: Partial<IEvidence>[]): Promise<IEvidence[]> {
    return Evidence.insertMany(data) as unknown as IEvidence[];
  }

  async findByCase(caseId: string): Promise<IEvidence[]> {
    return Evidence.find({ caseId });
  }

  async findByIdAndCase(id: string, caseId: string): Promise<IEvidence | null> {
    return Evidence.findOne({ _id: id, caseId });
  }

  async markDiscovered(id: string, caseId: string): Promise<IEvidence | null> {
    return Evidence.findOneAndUpdate({ _id: id, caseId }, { discovered: true }, { new: true });
  }

  async deleteByCase(caseId: string): Promise<void> {
    await Evidence.deleteMany({ caseId });
  }
}

export const evidenceRepository = new EvidenceRepository();

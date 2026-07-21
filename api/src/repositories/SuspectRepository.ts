import { Suspect, ISuspect } from '../models/Suspect.model';

export class SuspectRepository {
  async createMany(data: Partial<ISuspect>[]): Promise<ISuspect[]> {
    return Suspect.insertMany(data) as unknown as ISuspect[];
  }

  async findByCase(caseId: string): Promise<ISuspect[]> {
    return Suspect.find({ caseId });
  }

  async findById(id: string): Promise<ISuspect | null> {
    return Suspect.findById(id);
  }

  async findByIdAndCase(id: string, caseId: string): Promise<ISuspect | null> {
    return Suspect.findOne({ _id: id, caseId });
  }

  async update(id: string, data: Partial<ISuspect>): Promise<ISuspect | null> {
    return Suspect.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteByCase(caseId: string): Promise<void> {
    await Suspect.deleteMany({ caseId });
  }
}

export const suspectRepository = new SuspectRepository();

import { Case, ICase } from '../models/Case.model';

export class CaseRepository {
  async create(data: Partial<ICase>): Promise<ICase> {
    return Case.create(data);
  }

  async findById(id: string): Promise<ICase | null> {
    return Case.findById(id);
  }

  async findByUser(userId: string): Promise<ICase[]> {
    return Case.find({ userId }).sort({ createdAt: -1 });
  }

  async findByIdAndUser(id: string, userId: string): Promise<ICase | null> {
    return Case.findOne({ _id: id, userId });
  }

  async update(id: string, data: Partial<ICase>): Promise<ICase | null> {
    return Case.findByIdAndUpdate(id, data, { new: true });
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await Case.deleteOne({ _id: id, userId });
    return result.deletedCount > 0;
  }
}

export const caseRepository = new CaseRepository();

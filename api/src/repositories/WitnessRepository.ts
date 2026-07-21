import { Witness, IWitness } from '../models/Witness.model';

export class WitnessRepository {
  async createMany(data: Partial<IWitness>[]): Promise<IWitness[]> {
    return Witness.insertMany(data) as unknown as IWitness[];
  }

  async findByCase(caseId: string): Promise<IWitness[]> {
    return Witness.find({ caseId });
  }

  async findById(id: string): Promise<IWitness | null> {
    return Witness.findById(id);
  }

  async findByIdAndCase(id: string, caseId: string): Promise<IWitness | null> {
    return Witness.findOne({ _id: id, caseId });
  }

  async deleteByCase(caseId: string): Promise<void> {
    await Witness.deleteMany({ caseId });
  }
}

export const witnessRepository = new WitnessRepository();

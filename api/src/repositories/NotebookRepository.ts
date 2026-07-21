import { Notebook, INotebook } from '../models/Notebook.model';

export class NotebookRepository {
  async create(data: Partial<INotebook>): Promise<INotebook> {
    return Notebook.create(data);
  }

  async findByCase(caseId: string): Promise<INotebook | null> {
    return Notebook.findOne({ caseId });
  }

  async update(caseId: string, data: Partial<INotebook>): Promise<INotebook | null> {
    return Notebook.findOneAndUpdate({ caseId }, data, { new: true });
  }

  async deleteByCase(caseId: string): Promise<void> {
    await Notebook.deleteOne({ caseId });
  }
}

export const notebookRepository = new NotebookRepository();

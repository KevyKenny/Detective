import { Request, Response } from 'express';
import { notebookService } from '../services/NotebookService';
import { asyncHandler } from '../utils/asyncHandler';
import { param } from '../utils/params';

export class NotebookController {
  get = asyncHandler(async (req: Request, res: Response) => {
    const notebook = await notebookService.getNotebook(req.user!.userId, param(req.params.caseId));
    res.json({ success: true, data: notebook });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const notebook = await notebookService.updatePlayerNotes(
      req.user!.userId,
      param(req.params.caseId),
      req.body.playerNotes || '',
    );
    res.json({ success: true, data: notebook });
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const notebook = await notebookService.refreshNotebook(
      req.user!.userId,
      param(req.params.caseId),
    );
    res.json({ success: true, data: notebook });
  });
}

export const notebookController = new NotebookController();

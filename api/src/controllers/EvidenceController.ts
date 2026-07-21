import { Request, Response } from 'express';
import { evidenceService } from '../services/EvidenceService';
import { asyncHandler } from '../utils/asyncHandler';
import { param } from '../utils/params';

export class EvidenceController {
  list = asyncHandler(async (req: Request, res: Response) => {
    const evidence = await evidenceService.listEvidence(req.user!.userId, param(req.params.caseId));
    res.json({ success: true, data: evidence });
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const item = await evidenceService.getEvidence(
      req.user!.userId,
      param(req.params.caseId),
      param(req.params.evidenceId),
    );
    res.json({ success: true, data: item });
  });

  markDiscovered = asyncHandler(async (req: Request, res: Response) => {
    const item = await evidenceService.markDiscovered(
      req.user!.userId,
      param(req.params.caseId),
      param(req.params.evidenceId),
    );
    res.json({ success: true, data: item });
  });
}

export const evidenceController = new EvidenceController();

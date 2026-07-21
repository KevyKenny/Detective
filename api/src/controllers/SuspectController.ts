import { Request, Response } from 'express';
import { suspectService } from '../services/SuspectService';
import { asyncHandler } from '../utils/asyncHandler';
import { param } from '../utils/params';

export class SuspectController {
  list = asyncHandler(async (req: Request, res: Response) => {
    const suspects = await suspectService.listSuspects(req.user!.userId, param(req.params.caseId));
    res.json({ success: true, data: suspects });
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const suspect = await suspectService.getSuspect(
      req.user!.userId,
      param(req.params.caseId),
      param(req.params.suspectId),
    );
    res.json({ success: true, data: suspect });
  });
}

export const suspectController = new SuspectController();

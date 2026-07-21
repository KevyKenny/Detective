import { Request, Response } from 'express';
import { witnessService } from '../services/WitnessService';
import { asyncHandler } from '../utils/asyncHandler';
import { param } from '../utils/params';

export class WitnessController {
  list = asyncHandler(async (req: Request, res: Response) => {
    const witnesses = await witnessService.listWitnesses(req.user!.userId, param(req.params.caseId));
    res.json({ success: true, data: witnesses });
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const witness = await witnessService.getWitness(
      req.user!.userId,
      param(req.params.caseId),
      param(req.params.witnessId),
    );
    res.json({ success: true, data: witness });
  });
}

export const witnessController = new WitnessController();

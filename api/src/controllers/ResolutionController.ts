import { Request, Response } from 'express';
import { resolutionEvaluatorService } from '../services/ai/ResolutionEvaluatorService';
import { asyncHandler } from '../utils/asyncHandler';
import { param } from '../utils/params';

export class ResolutionController {
  submit = asyncHandler(async (req: Request, res: Response) => {
    const result = await resolutionEvaluatorService.submitAccusation(
      req.user!.userId,
      param(req.params.caseId),
      req.body.accusedSuspectId,
      req.body.reasoning,
    );
    res.json({ success: true, data: result });
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const result = await resolutionEvaluatorService.getResult(
      req.user!.userId,
      param(req.params.caseId),
    );
    res.json({ success: true, data: result });
  });
}

export const resolutionController = new ResolutionController();

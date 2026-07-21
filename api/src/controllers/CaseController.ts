import { Request, Response } from 'express';
import { caseService } from '../services/CaseService';
import { asyncHandler } from '../utils/asyncHandler';
import { param } from '../utils/params';

export class CaseController {
  create = asyncHandler(async (req: Request, res: Response) => {
    const result = await caseService.createCase(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: result });
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const cases = await caseService.listCases(req.user!.userId);
    res.json({ success: true, data: cases });
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const caseDoc = await caseService.getCase(req.user!.userId, param(req.params.caseId));
    res.json({ success: true, data: caseDoc });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    const result = await caseService.deleteCase(req.user!.userId, param(req.params.caseId));
    res.json({ success: true, data: result });
  });
}

export const caseController = new CaseController();

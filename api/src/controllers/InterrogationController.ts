import { Request, Response } from 'express';
import { interrogationEngineService } from '../services/ai/InterrogationEngineService';
import { sanitizeUserMessage } from '../middlewares/promptSanitizer.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { param } from '../utils/params';

export class InterrogationController {
  start = asyncHandler(async (req: Request, res: Response) => {
    const caseId = param(req.params.caseId);
    const npcId = param(req.params.npcId);
    const npcType = (req.query.npcType as string) || 'suspect';
    const result = await interrogationEngineService.startInterrogation(
      req.user!.userId,
      caseId,
      npcId,
      npcType,
    );
    res.json({ success: true, data: result });
  });

  sendMessage = asyncHandler(async (req: Request, res: Response) => {
    const caseId = param(req.params.caseId);
    const npcId = param(req.params.npcId);
    const npcType = (req.query.npcType as string) || 'suspect';
    const message = sanitizeUserMessage(req.body.message);
    const conversation = await interrogationEngineService.sendMessage(
      req.user!.userId,
      caseId,
      npcId,
      npcType,
      message,
    );
    res.json({ success: true, data: conversation });
  });

  history = asyncHandler(async (req: Request, res: Response) => {
    const caseId = param(req.params.caseId);
    const npcId = param(req.params.npcId);
    const conversation = await interrogationEngineService.getHistory(
      req.user!.userId,
      caseId,
      npcId,
    );
    res.json({ success: true, data: conversation });
  });
}

export const interrogationController = new InterrogationController();

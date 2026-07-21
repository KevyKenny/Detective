import { Router } from 'express';
import { interrogationController } from '../controllers/InterrogationController';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { aiRateLimit } from '../middlewares/rateLimit.middleware';
import { sendMessageSchema } from '@detective/shared';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.post('/:npcId/start', aiRateLimit, interrogationController.start);
router.post(
  '/:npcId/messages',
  aiRateLimit,
  validateBody(sendMessageSchema),
  interrogationController.sendMessage,
);
router.get('/:npcId/history', interrogationController.history);

export default router;

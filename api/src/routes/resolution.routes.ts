import { Router } from 'express';
import { resolutionController } from '../controllers/ResolutionController';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { aiRateLimit } from '../middlewares/rateLimit.middleware';
import { submitAccusationSchema } from '@detective/shared';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.post('/', aiRateLimit, validateBody(submitAccusationSchema), resolutionController.submit);
router.get('/', resolutionController.get);

export default router;

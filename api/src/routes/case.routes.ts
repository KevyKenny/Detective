import { Router } from 'express';
import { caseController } from '../controllers/CaseController';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { aiRateLimit } from '../middlewares/rateLimit.middleware';
import { createCaseSchema } from '@detective/shared';

const router = Router();

router.use(authMiddleware);

router.post('/', aiRateLimit, validateBody(createCaseSchema), caseController.create);
router.get('/', caseController.list);
router.get('/:caseId', caseController.get);
router.delete('/:caseId', caseController.delete);

export default router;

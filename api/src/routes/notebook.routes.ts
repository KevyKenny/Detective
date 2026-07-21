import { Router } from 'express';
import { notebookController } from '../controllers/NotebookController';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { aiRateLimit } from '../middlewares/rateLimit.middleware';
import { updateNotebookSchema } from '@detective/shared';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/', notebookController.get);
router.patch('/', validateBody(updateNotebookSchema), notebookController.update);
router.post('/refresh', aiRateLimit, notebookController.refresh);

export default router;

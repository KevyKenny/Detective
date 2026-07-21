import { Router } from 'express';
import { evidenceController } from '../controllers/EvidenceController';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/', evidenceController.list);
router.get('/:evidenceId', evidenceController.get);
router.patch('/:evidenceId', evidenceController.markDiscovered);

export default router;

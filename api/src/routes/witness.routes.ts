import { Router } from 'express';
import { witnessController } from '../controllers/WitnessController';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/', witnessController.list);
router.get('/:witnessId', witnessController.get);

export default router;

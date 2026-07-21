import { Router } from 'express';
import { suspectController } from '../controllers/SuspectController';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/', suspectController.list);
router.get('/:suspectId', suspectController.get);

export default router;

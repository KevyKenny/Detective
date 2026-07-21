import { Router } from 'express';
import authRoutes from './auth.routes';
import caseRoutes from './case.routes';
import suspectRoutes from './suspect.routes';
import witnessRoutes from './witness.routes';
import evidenceRoutes from './evidence.routes';
import interrogationRoutes from './interrogation.routes';
import notebookRoutes from './notebook.routes';
import resolutionRoutes from './resolution.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/cases', caseRoutes);
router.use('/cases/:caseId/suspects', suspectRoutes);
router.use('/cases/:caseId/witnesses', witnessRoutes);
router.use('/cases/:caseId/evidence', evidenceRoutes);
router.use('/cases/:caseId/interrogations', interrogationRoutes);
router.use('/cases/:caseId/notebook', notebookRoutes);
router.use('/cases/:caseId/resolve', resolutionRoutes);

export default router;

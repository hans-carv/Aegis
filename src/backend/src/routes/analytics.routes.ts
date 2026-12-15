import { Router } from 'express';
import { obtenerKpisAnalyticsController } from '../controllers/analytics.controller';
import { authenticateJWT, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.get(
  '/admin/analytics/kpis',
  authenticateJWT,
  authorizeRole('ADMIN'),
  obtenerKpisAnalyticsController
);

export default router;

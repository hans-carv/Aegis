import { Router } from 'express';
import { obtenerAlertasSanitariasController } from '../controllers/alertasSanitarias.controller';
import { authenticateJWT, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.get(
  '/admin/alertas-sanitarias',
  authenticateJWT,
  authorizeRole('ADMIN'),
  obtenerAlertasSanitariasController
);

export default router;

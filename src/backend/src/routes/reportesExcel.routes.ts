import { Router } from 'express';
import { exportarExcelController } from '../controllers/reportesExcel.controller';
import { authenticateJWT, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.get(
  '/admin/reportes/exportar-excel',
  authenticateJWT,
  authorizeRole('ADMIN'),
  exportarExcelController
);

export default router;

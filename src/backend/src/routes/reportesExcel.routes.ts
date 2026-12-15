import { Router } from 'express';
import multer from 'multer';
import { exportarExcelController } from '../controllers/reportesExcel.controller';
import {
  descargarPlantillaImportacionController,
  importarExcelController,
} from '../controllers/importarExcel.controller';
import { authenticateJWT, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();
const uploadExcel = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.get(
  '/admin/reportes/exportar-excel',
  authenticateJWT,
  authorizeRole('ADMIN'),
  exportarExcelController
);

router.get(
  '/admin/reportes/plantilla-importacion',
  authenticateJWT,
  authorizeRole('ADMIN'),
  descargarPlantillaImportacionController
);

router.post(
  '/admin/importar-excel',
  authenticateJWT,
  authorizeRole('ADMIN'),
  uploadExcel.single('archivo'),
  importarExcelController
);

export default router;

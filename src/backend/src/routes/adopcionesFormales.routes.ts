import { Router } from 'express';
import multer from 'multer';
import {
  vincularAdopcionController,
  obtenerFichaAdminGatoController,
  listarAdopcionesController,
} from '../controllers/adopcionesFormales.controller';
import {
  descargarContratoPdfController,
  subirContratoFirmadoController,
} from '../controllers/contratoAdopcion.controller';
import {
  descargarCarnetMedicoPdfController,
  obtenerResumenCarnetMedicoController,
  listarMisAdopcionesCarnetController,
} from '../controllers/carnetMedico.controller';
import {
  registrarSeguimientoController,
  listarSeguimientosController,
  calificarSeguimientoController,
  obtenerEvidenciaSeguimientoController,
} from '../controllers/seguimiento.controller';
import { authenticateJWT, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();
const uploadContrato = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.get(
  '/admin/adopciones',
  authenticateJWT,
  authorizeRole('ADMIN'),
  listarAdopcionesController
);

router.post(
  '/admin/adopciones/vincular',
  authenticateJWT,
  authorizeRole('ADMIN'),
  vincularAdopcionController
);

router.get(
  '/admin/cats/:id/ficha',
  authenticateJWT,
  authorizeRole('ADMIN'),
  obtenerFichaAdminGatoController
);

router.get(
  ['/admin/adopciones/:id/contrato-pdf', '/admin/adopciones/:id/contrado-pdf'],
  authenticateJWT,
  authorizeRole('ADMIN'),
  descargarContratoPdfController
);

router.post(
  '/admin/adopciones/:id/contrato-firmado',
  authenticateJWT,
  authorizeRole('ADMIN'),
  uploadContrato.single('contrato'),
  subirContratoFirmadoController
);

router.get(
  '/adopciones/mias',
  authenticateJWT,
  listarMisAdopcionesCarnetController
);

router.get(
  '/adopciones/:id/carnet-medico',
  authenticateJWT,
  obtenerResumenCarnetMedicoController
);

router.get(
  '/adopciones/:id/carnet-medico-pdf',
  authenticateJWT,
  descargarCarnetMedicoPdfController
);

router.post(
  '/adopciones/:id/seguimientos',
  authenticateJWT,
  uploadContrato.single('evidencia'),
  registrarSeguimientoController
);

router.get(
  '/adopciones/:id/seguimientos',
  authenticateJWT,
  listarSeguimientosController
);

router.get(
  '/seguimientos/:id/evidencia',
  authenticateJWT,
  obtenerEvidenciaSeguimientoController
);

router.patch(
  '/admin/seguimientos/:id/calificacion',
  authenticateJWT,
  authorizeRole('ADMIN'),
  calificarSeguimientoController
);

export default router;
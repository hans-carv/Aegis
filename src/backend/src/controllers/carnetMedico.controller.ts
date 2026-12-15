import { Request, Response } from 'express';
import { CarnetMedicoService } from '../services/carnetMedico.service';

export const listarMisAdopcionesCarnetController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'No autenticado.' });
      return;
    }
    const data = await CarnetMedicoService.listarAdopcionesDeUsuario(req.user.id);
    res.status(200).json({ ok: true, data });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN LISTAR MIS ADOPCIONES:', error);
    res.status(500).json({ message: error.message || 'Error interno al listar adopciones.' });
  }
};

export const obtenerResumenCarnetMedicoController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
    if (!req.user) {
      res.status(401).json({ message: 'No autenticado.' });
      return;
    }

    const dto = await CarnetMedicoService.obtenerResumenCarnetMedico(id, {
      id: req.user.id,
      rol: req.user.rol,
    });

    res.status(200).json({ ok: true, data: dto });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN RESUMEN CARNET MEDICO:', error);
    res
      .status(500)
      .json({ message: error.message || 'Error interno al obtener el resumen del carnet médico.' });
  }
};

export const descargarCarnetMedicoPdfController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
    if (!req.user) {
      res.status(401).json({ message: 'No autenticado.' });
      return;
    }

    const { buffer, filename } = await CarnetMedicoService.generarCarnetMedicoPdf(id, {
      id: req.user.id,
      rol: req.user.rol,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);
    res.status(200).send(buffer);
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN GENERAR CARNET MEDICO PDF:', error);
    res
      .status(500)
      .json({ message: error.message || 'Error interno al generar el carnet médico PDF.' });
  }
};
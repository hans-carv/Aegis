import { Request, Response } from 'express';
import { SeguimientoService } from '../services/seguimiento.service';

export const registrarSeguimientoController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'No autenticado.' });
      return;
    }

    const adopcionId = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
    const data = await SeguimientoService.registrarSeguimiento(
      adopcionId,
      { id: req.user.id, rol: req.user.rol },
      {
        observacion: req.body?.observacion,
        pesoKg: req.body?.pesoKg ?? req.body?.peso_kg,
        estadoAdaptacion: req.body?.estadoAdaptacion ?? req.body?.estado_adaptacion,
        evidenciaUrl: req.body?.evidenciaUrl ?? req.body?.evidencia_url,
        fechaControl: req.body?.fechaControl ?? req.body?.fecha_control,
      },
      req.file
    );

    res.status(201).json({
      ok: true,
      mensaje: 'Control de seguimiento registrado correctamente.',
      data,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN REGISTRAR SEGUIMIENTO:', error);
    res.status(500).json({ message: error.message || 'Error interno al registrar el seguimiento.' });
  }
};

export const listarSeguimientosController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'No autenticado.' });
      return;
    }

    const adopcionId = Array.isArray(req.params.id) ? req.params.id[0] : (req.params.id as string);
    const data = await SeguimientoService.listarSeguimientos(adopcionId, {
      id: req.user.id,
      rol: req.user.rol,
    });

    res.status(200).json({
      ok: true,
      data,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN LISTAR SEGUIMIENTOS:', error);
    res.status(500).json({ message: error.message || 'Error interno al listar los seguimientos.' });
  }
};

export const calificarSeguimientoController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'No autenticado.' });
      return;
    }

    const seguimientoId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : (req.params.id as string);

    const data = await SeguimientoService.calificarSeguimiento(
      seguimientoId,
      req.user.id,
      req.body?.calificacion
    );

    res.status(200).json({
      ok: true,
      mensaje: 'Seguimiento calificado correctamente.',
      data,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN CALIFICAR SEGUIMIENTO:', error);
    res.status(500).json({ message: error.message || 'Error interno al calificar el seguimiento.' });
  }
};

export const obtenerEvidenciaSeguimientoController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'No autenticado.' });
      return;
    }

    const seguimientoId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : (req.params.id as string);

    const { buffer, mimeType } = await SeguimientoService.obtenerEvidenciaDescifrada(
      seguimientoId,
      { id: req.user.id, rol: req.user.rol }
    );

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Length', buffer.length);
    res.status(200).send(buffer);
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN OBTENER EVIDENCIA SEGUIMIENTO:', error);
    res.status(500).json({ message: error.message || 'Error al obtener la imagen de evidencia.' });
  }
};
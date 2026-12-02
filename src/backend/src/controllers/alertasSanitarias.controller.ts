import { Request, Response } from 'express';
import { AlertasSanitariasService } from '../services/alertasSanitarias.service';

export const obtenerAlertasSanitariasController = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const data = await AlertasSanitariasService.obtenerAlertasPendientes();
    res.status(200).json(data);
  } catch (error: any) {
    console.error('ERROR EN ALERTAS SANITARIAS:', error);
    res.status(500).json({
      message: error.message || 'Error interno al consultar alertas sanitarias.',
    });
  }
};

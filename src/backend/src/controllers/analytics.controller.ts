import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service';

export const obtenerKpisAnalyticsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const data = await AnalyticsService.obtenerKpis({
      periodo: req.query.periodo as string | undefined,
      fechaInicio: req.query.fechaInicio as string | undefined,
      fechaFin: req.query.fechaFin as string | undefined,
    });
    res.status(200).json(data);
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN ANALYTICS KPIS:', error);
    res.status(500).json({
      message: error.message || 'Error interno al calcular los KPIs.',
    });
  }
};

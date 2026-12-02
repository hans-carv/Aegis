import { Request, Response } from 'express';
import { ReportesExcelService } from '../services/reportesExcel.service';

export const exportarExcelController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { buffer, filename } = await ReportesExcelService.generarReporteXlsx({
      modulo: req.query.modulo as string | undefined,
      fechaInicio: req.query.fechaInicio as string | undefined,
      fechaFin: req.query.fechaFin as string | undefined,
      estado: req.query.estado as string | undefined,
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);
    res.status(200).send(buffer);
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    console.error('ERROR EN EXPORTAR EXCEL:', error);
    res.status(500).json({ message: error.message || 'Error interno al exportar reporte Excel.' });
  }
};

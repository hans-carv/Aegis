import { Request, Response } from 'express';
import { ImportarExcelService } from '../services/importarExcel.service';

export const descargarPlantillaImportacionController = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const { buffer, filename } = await ImportarExcelService.generarPlantillaImportacion();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);
    res.status(200).send(buffer);
  } catch (error: any) {
    console.error('ERROR EN PLANTILLA IMPORTACION:', error);
    res.status(500).json({ message: error.message || 'Error interno al generar plantilla.' });
  }
};

export const importarExcelController = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = await ImportarExcelService.importarFelinosDesdeXlsx(req.file);
    res.status(201).json(data);
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({
        ok: false,
        message: error.message,
        ...(error.errores ? { errores: error.errores } : {}),
      });
      return;
    }
    console.error('ERROR EN IMPORTAR EXCEL:', error);
    res.status(500).json({ message: error.message || 'Error interno al importar archivo Excel.' });
  }
};

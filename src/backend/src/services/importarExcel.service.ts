import ExcelJS from 'exceljs';
import { pool } from '../config/db';

export const COLUMNAS_PLANTILLA_FELINOS = [
  'codigo_felino',
  'nombre',
  'peso',
  'edad_meses',
  'sexo',
  'estado',
  'talla',
  'color_pelaje',
  'temperamento',
  'esterilizado',
] as const;

export interface ErrorFilaImportacion {
  fila: number;
  columna: string;
  mensaje: string;
}

interface FilaFelinoValida {
  codigo_felino: string;
  nombre: string;
  peso: number;
  edad_meses: number;
  sexo: 'MACHO' | 'HEMBRA' | null;
  estado: 'CUARENTENA' | 'DISPONIBLE' | 'ADOPCION' | 'ADOPTADO';
  talla: string | null;
  color_pelaje: string | null;
  temperamento: string | null;
  esterilizado: boolean;
}

export class ImportarExcelService {
  static async generarPlantillaImportacion(): Promise<{ buffer: Buffer; filename: string }> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Sistema Teo Cat - Teo Cat Café';
    const sheet = workbook.addWorksheet('Plantilla_Felinos');

    sheet.columns = [
      { header: 'codigo_felino', key: 'codigo_felino', width: 18 },
      { header: 'nombre', key: 'nombre', width: 22 },
      { header: 'peso', key: 'peso', width: 12 },
      { header: 'edad_meses', key: 'edad_meses', width: 14 },
      { header: 'sexo', key: 'sexo', width: 12 },
      { header: 'estado', key: 'estado', width: 16 },
      { header: 'talla', key: 'talla', width: 14 },
      { header: 'color_pelaje', key: 'color_pelaje', width: 18 },
      { header: 'temperamento', key: 'temperamento', width: 20 },
      { header: 'esterilizado', key: 'esterilizado', width: 14 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF2B4C7E' },
    };

    const rawBuffer = await workbook.xlsx.writeBuffer();
    return {
      buffer: Buffer.from(rawBuffer),
      filename: 'Plantilla_Importacion_Felinos.xlsx',
    };
  }

  private static cellText(val: ExcelJS.CellValue): string {
    if (val === null || val === undefined) return '';
    if (typeof val === 'object' && 'text' in val) return String((val as any).text || '').trim();
    return String(val).trim();
  }

  private static parseBoolean(val: string): boolean {
    const norm = val.toLowerCase();
    return norm === 'true' || norm === '1' || norm === 'si' || norm === 'sí';
  }

  static async importarFelinosDesdeXlsx(file?: Express.Multer.File) {
    if (!file) {
      throw { status: 400, message: 'Debe adjuntar un archivo .xlsx para importar.' };
    }

    const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
    if (ext !== '.xlsx') {
      throw { status: 400, message: 'Formato inválido: solo se aceptan archivos .xlsx.' };
    }

    const workbook = new ExcelJS.Workbook();
    try {
      await workbook.xlsx.load(file.buffer as any);
    } catch {
      throw { status: 400, message: 'El archivo .xlsx está corrupto o no es legible.' };
    }

    const sheet = workbook.worksheets[0];
    if (!sheet || sheet.rowCount < 2) {
      throw {
        status: 400,
        message: 'La planilla .xlsx está vacía o no contiene filas de datos.',
      };
    }

    // Validar encabezados
    const headerRow = sheet.getRow(1);
    const headerMap = new Map<string, number>();
    headerRow.eachCell((cell, colNumber) => {
      const name = this.cellText(cell.value).toLowerCase();
      if (name) headerMap.set(name, colNumber);
    });

    const columnasRequeridas = ['codigo_felino', 'nombre', 'peso', 'edad_meses'];
    const faltantes = columnasRequeridas.filter((c) => !headerMap.has(c));
    if (faltantes.length > 0) {
      throw {
        status: 400,
        message: `La planilla no respeta las columnas de la plantilla oficial. Faltan: ${faltantes.join(', ')}.`,
      };
    }

    const errores: ErrorFilaImportacion[] = [];
    const filasValidas: FilaFelinoValida[] = [];
    const codigosEnArchivo = new Set<string>();

    const sexosValidos = new Set(['MACHO', 'HEMBRA']);
    const estadosValidos = new Set(['CUARENTENA', 'DISPONIBLE', 'ADOPCION', 'ADOPTADO']);

    for (let rowIdx = 2; rowIdx <= sheet.rowCount; rowIdx++) {
      const row = sheet.getRow(rowIdx);
      const getVal = (col: string) => {
        const idx = headerMap.get(col);
        return idx ? this.cellText(row.getCell(idx).value) : '';
      };

      const codigo = getVal('codigo_felino');
      const nombre = getVal('nombre');
      const pesoStr = getVal('peso');
      const edadStr = getVal('edad_meses');
      const sexoStr = getVal('sexo').toUpperCase();
      const estadoStr = getVal('estado').toUpperCase() || 'DISPONIBLE';
      const talla = getVal('talla') || null;
      const colorPelaje = getVal('color_pelaje') || null;
      const temperamento = getVal('temperamento') || null;
      const esterilizadoStr = getVal('esterilizado');

      // Ignorar filas totalmente vacías
      if (!codigo && !nombre && !pesoStr && !edadStr) continue;

      let filaTieneError = false;

      if (!codigo) {
        errores.push({ fila: rowIdx, columna: 'codigo_felino', mensaje: 'El código felino es obligatorio.' });
        filaTieneError = true;
      } else if (codigosEnArchivo.has(codigo.toUpperCase())) {
        errores.push({ fila: rowIdx, columna: 'codigo_felino', mensaje: `Código duplicado en el archivo: '${codigo}'.` });
        filaTieneError = true;
      } else {
        codigosEnArchivo.add(codigo.toUpperCase());
      }

      if (!nombre) {
        errores.push({ fila: rowIdx, columna: 'nombre', mensaje: 'El nombre es obligatorio.' });
        filaTieneError = true;
      }

      const peso = Number(pesoStr);
      if (!pesoStr || Number.isNaN(peso) || peso <= 0) {
        errores.push({ fila: rowIdx, columna: 'peso', mensaje: 'El peso debe ser un número positivo mayor a 0.' });
        filaTieneError = true;
      }

      const edad = Number(edadStr);
      if (!edadStr || !Number.isInteger(edad) || edad <= 0) {
        errores.push({ fila: rowIdx, columna: 'edad_meses', mensaje: 'La edad en meses debe ser un entero positivo.' });
        filaTieneError = true;
      }

      if (sexoStr && !sexosValidos.has(sexoStr)) {
        errores.push({ fila: rowIdx, columna: 'sexo', mensaje: "El sexo debe ser 'MACHO' o 'HEMBRA'." });
        filaTieneError = true;
      }

      if (!estadosValidos.has(estadoStr)) {
        errores.push({
          fila: rowIdx,
          columna: 'estado',
          mensaje: "Estado inválido. Valores permitidos: CUARENTENA, DISPONIBLE, ADOPCION, ADOPTADO.",
        });
        filaTieneError = true;
      }

      if (!filaTieneError) {
        filasValidas.push({
          codigo_felino: codigo,
          nombre,
          peso,
          edad_meses: edad,
          sexo: (sexoStr as 'MACHO' | 'HEMBRA') || null,
          estado: estadoStr as FilaFelinoValida['estado'],
          talla,
          color_pelaje: colorPelaje,
          temperamento,
          esterilizado: this.parseBoolean(esterilizadoStr),
        });
      }
    }

    if (filasValidas.length === 0 && errores.length === 0) {
      throw { status: 400, message: 'No se encontraron filas con datos para importar.' };
    }

    // Verificar duplicados contra la BD dentro de la transacción y hacer rollback si hay errores
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      if (filasValidas.length > 0) {
        const codigos = filasValidas.map((f) => f.codigo_felino);
        const existentes = await client.query(
          `SELECT codigo_felino FROM public.gatos WHERE codigo_felino = ANY($1::text[])`,
          [codigos]
        );
        const setExistentes = new Set(
          existentes.rows.map((r: any) => String(r.codigo_felino).toUpperCase())
        );

        filasValidas.forEach((f, idx) => {
          if (setExistentes.has(f.codigo_felino.toUpperCase())) {
            errores.push({
              fila: idx + 2,
              columna: 'codigo_felino',
              mensaje: `El código '${f.codigo_felino}' ya existe en la base de datos.`,
            });
          }
        });
      }

      if (errores.length > 0) {
        await client.query('ROLLBACK');
        throw {
          status: 422,
          message: `Importación abortada (rollback aplicado): se encontraron ${errores.length} error(es) de validación.`,
          errores,
        };
      }

      for (const f of filasValidas) {
        await client.query(
          `INSERT INTO public.gatos
             (codigo_felino, nombre, peso, edad_meses, sexo, estado, talla, color_pelaje, temperamento, esterilizado)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            f.codigo_felino,
            f.nombre,
            f.peso,
            f.edad_meses,
            f.sexo,
            f.estado,
            f.talla,
            f.color_pelaje,
            f.temperamento,
            f.esterilizado,
          ]
        );
      }

      await client.query('COMMIT');
      return {
        ok: true,
        insertados: filasValidas.length,
        codigos: filasValidas.map((f) => f.codigo_felino),
      };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }
}

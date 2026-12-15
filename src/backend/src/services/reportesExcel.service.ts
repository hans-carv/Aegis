import ExcelJS from 'exceljs';
import { query } from '../config/db';

export type ModuloReporteExcel = 'felinos' | 'adopciones' | 'visitas';

export interface FiltroReporteExcel {
  modulo?: string;
  fechaInicio?: string;
  fechaFin?: string;
  estado?: string;
}

export class ReportesExcelService {
  static async generarReporteXlsx(filtro: FiltroReporteExcel): Promise<{
    buffer: Buffer;
    filename: string;
  }> {
    const modulo = (filtro.modulo || '').toLowerCase() as ModuloReporteExcel;
    const modulosValidos: ModuloReporteExcel[] = ['felinos', 'adopciones', 'visitas'];

    if (!modulosValidos.includes(modulo)) {
      throw {
        status: 400,
        message: "El parámetro 'modulo' es obligatorio y debe ser 'felinos', 'adopciones' o 'visitas'.",
      };
    }

    const fechaInicio = filtro.fechaInicio ? new Date(filtro.fechaInicio) : null;
    const fechaFin = filtro.fechaFin ? new Date(filtro.fechaFin) : null;

    if (
      (fechaInicio && Number.isNaN(fechaInicio.getTime())) ||
      (fechaFin && Number.isNaN(fechaFin.getTime()))
    ) {
      throw { status: 400, message: 'El rango de fechas proporcionado no es válido.' };
    }

    const inicioIso = fechaInicio ? fechaInicio.toISOString() : null;
    const finIso = fechaFin ? fechaFin.toISOString() : null;
    const estadoFiltro = filtro.estado?.trim() || null;

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Sistema Teo Cat - Teo Cat Café';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet(`Reporte_${modulo}`);

    if (modulo === 'felinos') {
      sheet.columns = [
        { header: 'Código Felino', key: 'codigo_felino', width: 18 },
        { header: 'Nombre', key: 'nombre', width: 22 },
        { header: 'Sexo', key: 'sexo', width: 12 },
        { header: 'Edad (meses)', key: 'edad_meses', width: 14 },
        { header: 'Peso (kg)', key: 'peso', width: 12 },
        { header: 'Talla', key: 'talla', width: 14 },
        { header: 'Estado', key: 'estado', width: 16 },
        { header: 'Esterilizado', key: 'esterilizado', width: 14 },
        { header: 'Fecha Registro', key: 'created_at', width: 20 },
      ];

      const res = await query(
        `SELECT
           codigo_felino,
           nombre,
           sexo,
           edad_meses,
           peso,
           talla,
           estado,
           COALESCE(esterilizado, FALSE) AS esterilizado,
           created_at
         FROM public.gatos
         WHERE ($1::text IS NULL OR UPPER(estado) = UPPER($1::text))
           AND ($2::timestamptz IS NULL OR created_at >= $2::timestamptz)
           AND ($3::timestamptz IS NULL OR created_at <= $3::timestamptz)
         ORDER BY created_at DESC`,
        [estadoFiltro, inicioIso, finIso]
      );

      for (const r of res.rows) {
        sheet.addRow({
          codigo_felino: r.codigo_felino,
          nombre: r.nombre,
          sexo: r.sexo || 'N/A',
          edad_meses: Number(r.edad_meses),
          peso: Number(r.peso),
          talla: r.talla || 'N/A',
          estado: r.estado,
          esterilizado: r.esterilizado ? 'Sí' : 'No',
          created_at: new Date(r.created_at),
        });
      }
    } else if (modulo === 'adopciones') {
      sheet.columns = [
        { header: 'ID Adopción', key: 'id', width: 38 },
        { header: 'Código Felino', key: 'codigo_felino', width: 18 },
        { header: 'Felino', key: 'gato_nombre', width: 20 },
        { header: 'Adoptante', key: 'adoptante_nombre', width: 28 },
        { header: 'Email Adoptante', key: 'adoptante_email', width: 28 },
        { header: 'Teléfono', key: 'telefono_tenencia', width: 16 },
        { header: 'Estado Vínculo', key: 'estado_vinculo', width: 18 },
        { header: 'Fecha Adopción', key: 'fecha_adopcion', width: 20 },
      ];

      // Nunca incluimos password_hash, tokens ni vectores de cifrado
      const res = await query(
        `SELECT
           af.id,
           g.codigo_felino,
           g.nombre AS gato_nombre,
           u.nombre_completo AS adoptante_nombre,
           u.email AS adoptante_email,
           af.telefono_tenencia,
           af.estado_vinculo,
           af.fecha_adopcion
         FROM public.adopciones_formales af
         JOIN public.gatos g ON g.id = af.gato_id
         JOIN public.usuarios u ON u.id = af.adoptante_id
         WHERE ($1::text IS NULL OR UPPER(af.estado_vinculo) = UPPER($1::text))
           AND ($2::timestamptz IS NULL OR af.fecha_adopcion >= $2::timestamptz)
           AND ($3::timestamptz IS NULL OR af.fecha_adopcion <= $3::timestamptz)
         ORDER BY af.fecha_adopcion DESC`,
        [estadoFiltro, inicioIso, finIso]
      );

      for (const r of res.rows) {
        sheet.addRow({
          id: r.id,
          codigo_felino: r.codigo_felino,
          gato_nombre: r.gato_nombre,
          adoptante_nombre: r.adoptante_nombre,
          adoptante_email: r.adoptante_email,
          telefono_tenencia: r.telefono_tenencia || 'N/A',
          estado_vinculo: r.estado_vinculo,
          fecha_adopcion: new Date(r.fecha_adopcion),
        });
      }
    } else {
      sheet.columns = [
        { header: 'ID Visita', key: 'id', width: 38 },
        { header: 'Fecha Visita', key: 'fecha_visita', width: 16 },
        { header: 'Hora Inicio', key: 'hora_inicio', width: 14 },
        { header: 'Hora Fin', key: 'hora_fin', width: 14 },
        { header: 'Felino', key: 'gato_nombre', width: 20 },
        { header: 'Postulante', key: 'postulante_nombre', width: 26 },
        { header: 'Estado Visita', key: 'estado', width: 18 },
        { header: 'Dictamen', key: 'dictamen', width: 22 },
      ];

      const res = await query(
        `SELECT
           v.id,
           v.fecha_visita,
           v.hora_inicio,
           v.hora_fin,
           g.nombre AS gato_nombre,
           u.nombre_completo AS postulante_nombre,
           v.estado,
           v.dictamen
         FROM public.visitas_domiciliarias v
         JOIN public.postulaciones_adopcion p ON p.id = v.postulacion_id
         JOIN public.gatos g ON g.id = p.gato_id
         JOIN public.usuarios u ON u.id = p.usuario_id
         WHERE ($1::text IS NULL OR UPPER(v.estado) = UPPER($1::text))
           AND ($2::timestamptz IS NULL OR v.fecha_visita >= ($2::timestamptz)::date)
           AND ($3::timestamptz IS NULL OR v.fecha_visita <= ($3::timestamptz)::date)
         ORDER BY v.fecha_visita DESC`,
        [estadoFiltro, inicioIso, finIso]
      );

      for (const r of res.rows) {
        sheet.addRow({
          id: r.id,
          fecha_visita: new Date(r.fecha_visita),
          hora_inicio: String(r.hora_inicio),
          hora_fin: String(r.hora_fin),
          gato_nombre: r.gato_nombre,
          postulante_nombre: r.postulante_nombre,
          estado: r.estado,
          dictamen: r.dictamen || 'PENDIENTE',
        });
      }
    }

    // Estilo del encabezado
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF2B4C7E' },
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

    const rawBuffer = await workbook.xlsx.writeBuffer();
    const buffer = Buffer.from(rawBuffer);
    const filename = `Reporte_${modulo}_${new Date().toISOString().slice(0, 10)}.xlsx`;

    return { buffer, filename };
  }
}

import PDFDocument from 'pdfkit';
import { query } from '../config/db';

export interface ControlInmunologicoResumen {
  tipo_control: 'VACUNA' | 'DESPARASITACION';
  nombre_biologico: string;
  fecha_aplicacion: string;
  fecha_proximo_refuerzo: string;
  veterinario_responsable: string | null;
}

export interface CarnetMedicoResumenDto {
  adopcionId: string;
  fechaAdopcion: string;
  adoptanteNombre: string;
  felino: {
    id: string;
    nombre: string;
    codigoFelino: string;
    esterilizado: boolean;
    resultadoVif: string | null;
    resultadoVilef: string | null;
  };
  estadoEsquemaVacunas: string;
  vacunas: ControlInmunologicoResumen[];
  desparasitaciones: ControlInmunologicoResumen[];
  recomendacionesCuidado: string[];
}

export interface AdopcionConCarnetResumen {
  adopcionId: string;
  gatoId: string;
  felinoNombre: string;
  codigoFelino: string;
  fechaAdopcion: string;
  adoptanteNombre: string;
  adoptanteEmail: string;
}

export class CarnetMedicoService {
  static async listarAdopcionesDeUsuario(
    usuarioId: string
  ): Promise<AdopcionConCarnetResumen[]> {
    const res = await query(
      `SELECT
         af.id AS adopcion_id,
         af.gato_id,
         g.nombre AS felino_nombre,
         g.codigo_felino,
         af.fecha_adopcion,
         u.nombre_completo AS adoptante_nombre,
         u.email AS adoptante_email
       FROM public.adopciones_formales af
       JOIN public.gatos g ON af.gato_id = g.id
       JOIN public.usuarios u ON af.adoptante_id = u.id
       WHERE af.adoptante_id = $1
         AND af.estado_vinculo = 'VIGENTE'
       ORDER BY af.fecha_adopcion DESC`,
      [usuarioId]
    );

    return res.rows.map((row: any) => {
      const fecha = row.fecha_adopcion ? new Date(row.fecha_adopcion) : null;
      return {
        adopcionId: row.adopcion_id,
        gatoId: row.gato_id,
        felinoNombre: row.felino_nombre,
        codigoFelino: row.codigo_felino,
        fechaAdopcion:
          fecha && !Number.isNaN(fecha.getTime())
            ? fecha.toISOString().slice(0, 10)
            : String(row.fecha_adopcion || ''),
        adoptanteNombre: row.adoptante_nombre,
        adoptanteEmail: row.adoptante_email,
      };
    });
  }

  static async obtenerResumenCarnetMedico(
    identificadorId: string,
    usuarioAutenticado: { id: string; rol: string }
  ): Promise<CarnetMedicoResumenDto> {
    const res = await query(
      `SELECT
         af.id AS adopcion_id,
         af.adoptante_id,
         af.fecha_adopcion,
         u.nombre_completo AS adoptante_nombre,
         g.id AS gato_id,
         g.nombre AS gato_nombre,
         g.codigo_felino,
         COALESCE(g.esterilizado, FALSE) AS esterilizado,
         g.resultado_vif,
         g.resultado_vilef
       FROM public.adopciones_formales af
       JOIN public.usuarios u ON af.adoptante_id = u.id
       JOIN public.gatos g ON af.gato_id = g.id
       WHERE af.id = $1 OR af.postulacion_id = $1
       LIMIT 1`,
      [identificadorId]
    );

    if (res.rows.length === 0) {
      throw { status: 404, message: 'No se encontró la adopción solicitada.' };
    }

    const exp = res.rows[0];
    const esAdmin = usuarioAutenticado.rol?.toUpperCase() === 'ADMIN';
    const esAdoptanteLegitimo = exp.adoptante_id === usuarioAutenticado.id;

    if (!esAdmin && !esAdoptanteLegitimo) {
      throw {
        status: 403,
        message:
          'Acceso denegado: solo la administración o el adoptante legítimo pueden acceder a este carnet médico.',
      };
    }

    const controlesRes = await query(
      `SELECT
         tipo_control,
         nombre_biologico,
         fecha_aplicacion,
         fecha_proximo_refuerzo,
         veterinario_responsable
       FROM public.controles_inmunologicos
       WHERE gato_id = $1
       ORDER BY fecha_aplicacion ASC`,
      [exp.gato_id]
    );

    const formatearFecha = (val: any): string => {
      if (!val) return 'N/A';
      const d = new Date(val);
      return Number.isNaN(d.getTime()) ? String(val) : d.toISOString().slice(0, 10);
    };

    const controles: ControlInmunologicoResumen[] = controlesRes.rows.map((row: any) => ({
      tipo_control: row.tipo_control,
      nombre_biologico: row.nombre_biologico,
      fecha_aplicacion: formatearFecha(row.fecha_aplicacion),
      fecha_proximo_refuerzo: formatearFecha(row.fecha_proximo_refuerzo),
      veterinario_responsable: row.veterinario_responsable || null,
    }));

    const vacunas = controles.filter((c) => c.tipo_control === 'VACUNA');
    const desparasitaciones = controles.filter((c) => c.tipo_control === 'DESPARASITACION');

    return {
      adopcionId: exp.adopcion_id,
      fechaAdopcion: formatearFecha(exp.fecha_adopcion),
      adoptanteNombre: exp.adoptante_nombre,
      felino: {
        id: exp.gato_id,
        nombre: exp.gato_nombre,
        codigoFelino: exp.codigo_felino,
        esterilizado: Boolean(exp.esterilizado),
        resultadoVif: exp.resultado_vif || 'No registrado',
        resultadoVilef: exp.resultado_vilef || 'No registrado',
      },
      estadoEsquemaVacunas:
        vacunas.length === 0 ? 'Esquema pendiente de inicio' : 'Esquema registrado',
      vacunas,
      desparasitaciones,
      recomendacionesCuidado: [
        'Mantener agua fresca y alimento balanceado acorde a la etapa de vida del felino.',
        'Respetar las fechas de próximos refuerzos de vacunación y desparasitación.',
        'Garantizar ambiente seguro en interiores (mallas en ventanas y balcones).',
        'Acudir a controles veterinarios preventivos anuales o ante cualquier cambio de apetito/ánimo.',
      ],
    };
  }

  static async generarCarnetMedicoPdf(
    identificadorId: string,
    usuarioAutenticado: { id: string; rol: string }
  ): Promise<{
    buffer: Buffer;
    filename: string;
    dto: CarnetMedicoResumenDto;
  }> {
    const dto = await this.obtenerResumenCarnetMedico(identificadorId, usuarioAutenticado);
    const buffer = await this.construirBufferPdf(dto);
    const filename = `Carnet_Medico_${dto.felino.codigoFelino}_${dto.adopcionId.slice(0, 8)}.pdf`;

    return { buffer, filename, dto };
  }

  private static construirBufferPdf(dto: CarnetMedicoResumenDto): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50, size: 'A4', compress: false });
        const chunks: Buffer[] = [];

        doc.on('data', (chunk: Buffer) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', (err: Error) => reject(err));

        const fechaEmision = new Date().toLocaleDateString('es-BO', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });

        doc
          .fontSize(16)
          .font('Helvetica-Bold')
          .text('PROYECTO TEO & TEO CAT CAFÉ', { align: 'center' })
          .moveDown(0.2);

        doc
          .fontSize(12)
          .text('CARNET SANITARIO Y FICHA MÉDICA RESUMIDA', { align: 'center' })
          .moveDown(0.4);

        doc
          .fontSize(9)
          .font('Helvetica')
          .text(`Adopción N°: ${dto.adopcionId}  |  Emisión: ${fechaEmision}`, {
            align: 'center',
          })
          .moveDown(1.2);

        doc.fontSize(11).font('Helvetica-Bold').text('I. DATOS DEL FELINO Y ADOPCIÓN').moveDown(0.4);
        doc
          .fontSize(10)
          .font('Helvetica')
          .text(`Nombre del Felino: ${dto.felino.nombre} (${dto.felino.codigoFelino})`)
          .text(`Adoptante Responsable: ${dto.adoptanteNombre}`)
          .text(`Fecha de Adopción: ${dto.fechaAdopcion}`)
          .text(
            `Estado de Esterilización / Castración: ${
              dto.felino.esterilizado ? 'Esterilizado/a' : 'Pendiente'
            }`
          )
          .text(
            `Pruebas Virales: VIF (${dto.felino.resultadoVif}) | ViLEF (${dto.felino.resultadoVilef})`
          )
          .moveDown(1);

        doc.fontSize(11).font('Helvetica-Bold').text('II. ESQUEMA DE VACUNACIÓN').moveDown(0.4);
        if (dto.vacunas.length === 0) {
          doc
            .fontSize(10)
            .font('Helvetica-Oblique')
            .text('Esquema pendiente de inicio')
            .moveDown(0.8);
        } else {
          doc.fontSize(10).font('Helvetica');
          dto.vacunas.forEach((v, idx) => {
            doc.text(
              `${idx + 1}. ${v.nombre_biologico} — Aplicada: ${v.fecha_aplicacion} | Próximo refuerzo: ${v.fecha_proximo_refuerzo}`
            );
          });
          doc.moveDown(0.8);
        }

        doc.fontSize(11).font('Helvetica-Bold').text('III. DESPARASITACIONES').moveDown(0.4);
        if (dto.desparasitaciones.length === 0) {
          doc
            .fontSize(10)
            .font('Helvetica-Oblique')
            .text('Sin desparasitaciones registradas.')
            .moveDown(0.8);
        } else {
          doc.fontSize(10).font('Helvetica');
          dto.desparasitaciones.forEach((d, idx) => {
            doc.text(
              `${idx + 1}. ${d.nombre_biologico} — Aplicada: ${d.fecha_aplicacion} | Próximo refuerzo: ${d.fecha_proximo_refuerzo}`
            );
          });
          doc.moveDown(0.8);
        }

        doc
          .fontSize(11)
          .font('Helvetica-Bold')
          .text('IV. RECOMENDACIONES DE CUIDADO')
          .moveDown(0.4);
        doc.fontSize(10).font('Helvetica');
        dto.recomendacionesCuidado.forEach((rec) => {
          doc.text(`• ${rec}`);
        });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}
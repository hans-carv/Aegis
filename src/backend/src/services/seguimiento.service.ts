import fs from 'fs';
import { query } from '../config/db';
import { FileEncryptionService } from './fileEncryption.service';

export interface RegistrarSeguimientoInput {
  observacion?: string;
  pesoKg?: number | string;
  estadoAdaptacion?: string;
  evidenciaUrl?: string;
  fechaControl?: string;
}

export class SeguimientoService {
  private static async verificarAccesoAdopcion(
    adopcionId: string,
    usuario: { id: string; rol: string }
  ) {
    const res = await query(
      `SELECT id, adoptante_id, estado_vinculo
       FROM public.adopciones_formales
       WHERE id = $1
       LIMIT 1`,
      [adopcionId]
    );

    if (res.rows.length === 0) {
      throw { status: 404, message: 'No se encontró la adopción solicitada.' };
    }

    const adopcion = res.rows[0];
    const esAdmin = usuario.rol?.toUpperCase() === 'ADMIN';
    const esAdoptante = adopcion.adoptante_id === usuario.id;

    if (!esAdmin && !esAdoptante) {
      throw {
        status: 403,
        message: 'Acceso denegado: no tienes permisos sobre esta adopción.',
      };
    }

    return adopcion;
  }

  static async registrarSeguimiento(
    adopcionId: string,
    usuario: { id: string; rol: string },
    input: RegistrarSeguimientoInput,
    file?: Express.Multer.File
  ) {
    const adopcion = await this.verificarAccesoAdopcion(adopcionId, usuario);

    if (adopcion.estado_vinculo !== 'VIGENTE') {
      throw {
        status: 409,
        message: `No se pueden registrar seguimientos para una adopción en estado '${adopcion.estado_vinculo}'.`,
      };
    }

    const observacion = input.observacion?.trim();
    const evidenciaUrlInput = input.evidenciaUrl?.trim();

    if (!observacion || (!file && !evidenciaUrlInput)) {
      throw {
        status: 400,
        message:
          'Se requiere una observación y evidencia fotográfica (archivo o URL) para registrar el seguimiento.',
      };
    }

    let pesoNum: number | null = null;
    if (input.pesoKg !== undefined && input.pesoKg !== null && String(input.pesoKg).trim() !== '') {
      pesoNum = Number(input.pesoKg);
      if (Number.isNaN(pesoNum) || pesoNum <= 0) {
        throw { status: 400, message: 'El peso debe ser un número positivo mayor a 0.' };
      }
    }

    let evidenciaFinal = evidenciaUrlInput || '';
    if (file) {
      const stored = FileEncryptionService.encryptAndStore(file.buffer, file.originalname);
      const mime = file.mimetype || 'image/jpeg';
      evidenciaFinal = `${stored.rutaCifrada}::${stored.iv}::${mime}`;
    }

    const fechaControl = input.fechaControl ? new Date(input.fechaControl) : new Date();
    if (Number.isNaN(fechaControl.getTime())) {
      throw { status: 400, message: 'La fecha de control proporcionada no es válida.' };
    }

    const insertRes = await query(
      `INSERT INTO public.seguimientos_post_adopcion
         (adopcion_id, registrado_por, observacion, peso_kg, estado_adaptacion, evidencia_url, fecha_control)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        adopcionId,
        usuario.id,
        observacion,
        pesoNum,
        input.estadoAdaptacion?.trim() || null,
        evidenciaFinal,
        fechaControl.toISOString(),
      ]
    );

    return insertRes.rows[0];
  }

  static async listarSeguimientos(
    adopcionId: string,
    usuario: { id: string; rol: string }
  ) {
    await this.verificarAccesoAdopcion(adopcionId, usuario);

    const res = await query(
      `SELECT
         s.id,
         s.adopcion_id,
         s.registrado_por,
         u.nombre_completo AS registrado_por_nombre,
         s.observacion,
         s.peso_kg,
         s.estado_adaptacion,
         s.evidencia_url,
         s.calificacion,
         s.calificado_por,
         s.fecha_calificacion,
         s.fecha_control,
         s.created_at
       FROM public.seguimientos_post_adopcion s
       JOIN public.usuarios u ON u.id = s.registrado_por
       WHERE s.adopcion_id = $1
       ORDER BY s.fecha_control ASC, s.created_at ASC`,
      [adopcionId]
    );

    return res.rows;
  }

  static async obtenerEvidenciaDescifrada(
    seguimientoId: string,
    usuario: { id: string; rol: string }
  ): Promise<{ buffer: Buffer; mimeType: string }> {
    const res = await query(
      `SELECT s.id, s.adopcion_id, s.evidencia_url
       FROM public.seguimientos_post_adopcion s
       WHERE s.id = $1
       LIMIT 1`,
      [seguimientoId]
    );

    if (res.rows.length === 0) {
      throw { status: 404, message: 'Registro de seguimiento no encontrado.' };
    }

    const seg = res.rows[0];
    await this.verificarAccesoAdopcion(seg.adopcion_id, usuario);

    const rawUrl: string = seg.evidencia_url || '';
    const partes = rawUrl.split('::');

    if (partes.length >= 2) {
      const [rutaCifrada, ivHex, mimeType] = partes;
      const buffer = FileEncryptionService.decryptFile(rutaCifrada, ivHex);
      return { buffer, mimeType: mimeType || 'image/jpeg' };
    }

    if (fs.existsSync(rawUrl)) {
      return { buffer: fs.readFileSync(rawUrl), mimeType: 'image/jpeg' };
    }

    throw { status: 404, message: 'No hay archivo binario local asociado a este seguimiento.' };
  }

  static async calificarSeguimiento(
    seguimientoId: string,
    adminId: string,
    calificacion: string
  ) {
    if (calificacion !== 'satisfactorio' && calificacion !== 'con_observacion') {
      throw {
        status: 400,
        message: "La calificación debe ser 'satisfactorio' o 'con_observacion'.",
      };
    }

    const res = await query(
      `UPDATE public.seguimientos_post_adopcion
       SET calificacion = $1,
           calificado_por = $2,
           fecha_calificacion = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [calificacion, adminId, seguimientoId]
    );

    if (res.rows.length === 0) {
      throw { status: 404, message: 'No se encontró el registro de seguimiento.' };
    }

    return res.rows[0];
  }
}
import { query } from '../config/db';

export type NivelAlerta = 'vencida' | 'proximas_7_dias';
export type TipoAlertaSanitaria = 'VACUNA' | 'DESPARASITACION' | 'CASTRACION_PENDIENTE';

export interface AlertaSanitariaItem {
  idReferencia: string;
  gatoId: string;
  gatoNombre: string;
  codigoFelino: string;
  estadoFelino: string;
  tipoAlerta: TipoAlertaSanitaria;
  nivel: NivelAlerta;
  color: 'rojo' | 'amarillo';
  detalle: string;
  fechaObjetivo: string;
  diasDiferencia: number;
  adoptante: {
    nombre: string;
    email: string;
    telefono: string | null;
  } | null;
}

export interface AlertasSanitariasResponse {
  ok: true;
  resumen: {
    totalPendientes: number;
    vencidas: number;
    proximas7Dias: number;
  };
  vencidas: AlertaSanitariaItem[];
  proximas_7_dias: AlertaSanitariaItem[];
}

export class AlertasSanitariasService {
  static async obtenerAlertasPendientes(): Promise<AlertasSanitariasResponse> {
    // 1. Alertas por vacunas y desparasitaciones (último control de cada biológico por gato)
    const inmunoRes = await query(
      `WITH ultimos_controles AS (
         SELECT DISTINCT ON (c.gato_id, c.tipo_control, LOWER(TRIM(c.nombre_biologico)))
           c.id,
           c.gato_id,
           c.tipo_control,
           c.nombre_biologico,
           c.fecha_aplicacion,
           c.fecha_proximo_refuerzo,
           (c.fecha_proximo_refuerzo - CURRENT_DATE)::int AS dias_restantes
         FROM public.controles_inmunologicos c
         ORDER BY
           c.gato_id,
           c.tipo_control,
           LOWER(TRIM(c.nombre_biologico)),
           c.fecha_aplicacion DESC,
           c.created_at DESC
       )
       SELECT
         uc.id AS referencia_id,
         g.id AS gato_id,
         g.nombre AS gato_nombre,
         g.codigo_felino,
         g.estado AS estado_felino,
         uc.tipo_control,
         uc.nombre_biologico,
         uc.fecha_proximo_refuerzo,
         uc.dias_restantes,
         u.nombre_completo AS adoptante_nombre,
         u.email AS adoptante_email,
         af.telefono_tenencia AS adoptante_telefono
       FROM ultimos_controles uc
       JOIN public.gatos g ON g.id = uc.gato_id
       LEFT JOIN public.adopciones_formales af
         ON af.gato_id = g.id AND af.estado_vinculo = 'VIGENTE'
       LEFT JOIN public.usuarios u ON u.id = af.adoptante_id
       WHERE uc.fecha_proximo_refuerzo <= CURRENT_DATE + INTERVAL '7 days'
       ORDER BY uc.fecha_proximo_refuerzo ASC`
    );

    // 2. Alertas por castración pendiente (por fecha_programada_castracion o edad >= 6 meses)
    const castracionRes = await query(
      `SELECT
         g.id AS gato_id,
         g.nombre AS gato_nombre,
         g.codigo_felino,
         g.estado AS estado_felino,
         g.fecha_programada_castracion,
         CASE
           WHEN g.fecha_programada_castracion IS NOT NULL
             THEN (g.fecha_programada_castracion - CURRENT_DATE)::int
           ELSE 0
         END AS dias_restantes,
         (
           g.edad_meses +
           FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - g.created_at)) / (30.0 * 86400))
         )::int AS edad_estimada_meses,
         u.nombre_completo AS adoptante_nombre,
         u.email AS adoptante_email,
         af.telefono_tenencia AS adoptante_telefono
       FROM public.gatos g
       LEFT JOIN public.adopciones_formales af
         ON af.gato_id = g.id AND af.estado_vinculo = 'VIGENTE'
       LEFT JOIN public.usuarios u ON u.id = af.adoptante_id
       WHERE COALESCE(g.esterilizado, FALSE) = FALSE
         AND NOT EXISTS (
           SELECT 1
           FROM public.tratamientos_clinicos tc
           WHERE tc.gato_id = g.id AND tc.es_esterilizacion = TRUE
         )
         AND (
           (g.fecha_programada_castracion IS NOT NULL AND g.fecha_programada_castracion <= CURRENT_DATE + INTERVAL '7 days')
           OR (
             g.fecha_programada_castracion IS NULL
             AND (
               g.edad_meses +
               FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - g.created_at)) / (30.0 * 86400))
             ) >= 6
           )
         )
       ORDER BY g.fecha_programada_castracion ASC NULLS LAST, g.created_at ASC`
    );

    const vencidas: AlertaSanitariaItem[] = [];
    const proximas_7_dias: AlertaSanitariaItem[] = [];

    for (const row of inmunoRes.rows) {
      const dias = Number(row.dias_restantes);
      const esVencida = dias < 0;
      const item: AlertaSanitariaItem = {
        idReferencia: row.referencia_id,
        gatoId: row.gato_id,
        gatoNombre: row.gato_nombre,
        codigoFelino: row.codigo_felino,
        estadoFelino: row.estado_felino,
        tipoAlerta: row.tipo_control,
        nivel: esVencida ? 'vencida' : 'proximas_7_dias',
        color: esVencida ? 'rojo' : 'amarillo',
        detalle: `${row.tipo_control === 'VACUNA' ? 'Refuerzo de vacuna' : 'Desparasitación'}: ${row.nombre_biologico}`,
        fechaObjetivo: new Date(row.fecha_proximo_refuerzo).toISOString().slice(0, 10),
        diasDiferencia: dias,
        adoptante: row.adoptante_nombre
          ? {
              nombre: row.adoptante_nombre,
              email: row.adoptante_email,
              telefono: row.adoptante_telefono || null,
            }
          : null,
      };

      if (esVencida) {
        vencidas.push(item);
      } else {
        proximas_7_dias.push(item);
      }
    }

    const hoy = new Date().toISOString().slice(0, 10);
    for (const row of castracionRes.rows) {
      const tieneFechaProg = Boolean(row.fecha_programada_castracion);
      const dias = Number(row.dias_restantes ?? 0);
      const esProxima = tieneFechaProg && dias >= 0;
      const item: AlertaSanitariaItem = {
        idReferencia: row.gato_id,
        gatoId: row.gato_id,
        gatoNombre: row.gato_nombre,
        codigoFelino: row.codigo_felino,
        estadoFelino: row.estado_felino,
        tipoAlerta: 'CASTRACION_PENDIENTE',
        nivel: esProxima ? 'proximas_7_dias' : 'vencida',
        color: esProxima ? 'amarillo' : 'rojo',
        detalle: tieneFechaProg
          ? `Esterilización programada (${new Date(row.fecha_programada_castracion).toISOString().slice(0, 10)})`
          : `Esterilización pendiente (edad estimada: ${row.edad_estimada_meses} meses)`,
        fechaObjetivo: tieneFechaProg
          ? new Date(row.fecha_programada_castracion).toISOString().slice(0, 10)
          : hoy,
        diasDiferencia: dias,
        adoptante: row.adoptante_nombre
          ? {
              nombre: row.adoptante_nombre,
              email: row.adoptante_email,
              telefono: row.adoptante_telefono || null,
            }
          : null,
      };
      if (esProxima) {
        proximas_7_dias.push(item);
      } else {
        vencidas.push(item);
      }
    }

    return {
      ok: true,
      resumen: {
        totalPendientes: vencidas.length + proximas_7_dias.length,
        vencidas: vencidas.length,
        proximas7Dias: proximas_7_dias.length,
      },
      vencidas,
      proximas_7_dias,
    };
  }
}

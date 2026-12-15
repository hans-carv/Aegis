import { query } from '../config/db';

export type PeriodoAnalytics = 'mensual' | 'trimestral' | 'anual' | 'todo';

export interface FiltroAnalytics {
  periodo?: string;
  fechaInicio?: string;
  fechaFin?: string;
}

export class AnalyticsService {
  private static resolverRangoFechas(filtro: FiltroAnalytics): {
    periodoAplicado: PeriodoAnalytics;
    fechaInicio: string | null;
    fechaFin: string | null;
  } {
    const periodo = (filtro.periodo?.toLowerCase() || 'todo') as PeriodoAnalytics;
    const periodosValidos: PeriodoAnalytics[] = ['mensual', 'trimestral', 'anual', 'todo'];

    if (!periodosValidos.includes(periodo)) {
      throw {
        status: 400,
        message: "El parámetro 'periodo' debe ser 'mensual', 'trimestral', 'anual' o 'todo'.",
      };
    }

    if (filtro.fechaInicio || filtro.fechaFin) {
      const inicio = filtro.fechaInicio ? new Date(filtro.fechaInicio) : null;
      const fin = filtro.fechaFin ? new Date(filtro.fechaFin) : null;
      if ((inicio && Number.isNaN(inicio.getTime())) || (fin && Number.isNaN(fin.getTime()))) {
        throw { status: 400, message: 'Las fechas proporcionadas no son válidas.' };
      }
      return {
        periodoAplicado: periodo,
        fechaInicio: inicio ? inicio.toISOString() : null,
        fechaFin: fin ? fin.toISOString() : null,
      };
    }

    if (periodo === 'todo') {
      return { periodoAplicado: 'todo', fechaInicio: null, fechaFin: null };
    }

    const ahora = new Date();
    const inicio = new Date(ahora);
    if (periodo === 'mensual') inicio.setDate(inicio.getDate() - 30);
    if (periodo === 'trimestral') inicio.setDate(inicio.getDate() - 90);
    if (periodo === 'anual') inicio.setDate(inicio.getDate() - 365);

    return {
      periodoAplicado: periodo,
      fechaInicio: inicio.toISOString(),
      fechaFin: ahora.toISOString(),
    };
  }

  static async obtenerKpis(filtro: FiltroAnalytics) {
    const { periodoAplicado, fechaInicio, fechaFin } = this.resolverRangoFechas(filtro);

    // 1. Población actual de gatos por estado (tiempo real)
    const gatosRes = await query(
      `SELECT estado, COUNT(*)::int AS total
       FROM public.gatos
       GROUP BY estado
       ORDER BY estado ASC`
    );

    const porEstado: Record<string, number> = {};
    let totalGatos = 0;
    for (const row of gatosRes.rows) {
      porEstado[row.estado] = Number(row.total);
      totalGatos += Number(row.total);
    }

    // 2. Postulaciones y tasa de conversión a adopciones formales en el rango
    const postRes = await query(
      `SELECT estado, COUNT(*)::int AS total
       FROM public.postulaciones_adopcion
       WHERE ($1::timestamptz IS NULL OR created_at >= $1::timestamptz)
         AND ($2::timestamptz IS NULL OR created_at <= $2::timestamptz)
       GROUP BY estado`,
      [fechaInicio, fechaFin]
    );

    const postulacionesPorEstado: Record<string, number> = {};
    let totalPostulaciones = 0;
    for (const row of postRes.rows) {
      postulacionesPorEstado[row.estado] = Number(row.total);
      totalPostulaciones += Number(row.total);
    }

    const adopcionesRes = await query(
      `SELECT COUNT(*)::int AS total
       FROM public.adopciones_formales
       WHERE estado_vinculo = 'VIGENTE'
         AND ($1::timestamptz IS NULL OR fecha_adopcion >= $1::timestamptz)
         AND ($2::timestamptz IS NULL OR fecha_adopcion <= $2::timestamptz)`,
      [fechaInicio, fechaFin]
    );
    const adopcionesExitosas = Number(adopcionesRes.rows[0]?.total || 0);
    const tasaConversionPorcentaje =
      totalPostulaciones > 0
        ? Number(((adopcionesExitosas / totalPostulaciones) * 100).toFixed(2))
        : 0;

    // 3. Motivos de rechazo (visitas domiciliarias rechazadas + postulaciones rechazadas)
    const rechazosRes = await query(
      `SELECT
         COALESCE(NULLIF(TRIM(v.observaciones_dictamen), ''), 'Sin motivo especificado') AS motivo,
         COUNT(*)::int AS total
       FROM public.visitas_domiciliarias v
       WHERE v.dictamen = 'RECHAZADA'
         AND ($1::timestamptz IS NULL OR COALESCE(v.fecha_dictamen, v.created_at) >= $1::timestamptz)
         AND ($2::timestamptz IS NULL OR COALESCE(v.fecha_dictamen, v.created_at) <= $2::timestamptz)
       GROUP BY motivo
       ORDER BY total DESC`,
      [fechaInicio, fechaFin]
    );

    // 4. Ocupación de sala / aforo
    const aforoRes = await query(
      `SELECT COALESCE(SUM(aforo_maximo), 0)::int AS aforo_semanal
       FROM public.franjas_horarias
       WHERE activo = TRUE`
    );
    const aforoSemanal = Number(aforoRes.rows[0]?.aforo_semanal || 0);

    const reservasRes = await query(
      `SELECT
         TO_CHAR(DATE_TRUNC('week', fecha_reserva), 'YYYY-MM-DD') AS semana,
         COUNT(*)::int AS reservas,
         COALESCE(SUM(cantidad_personas), 0)::int AS personas
       FROM public.reservas_visita
       WHERE estado IN ('CONFIRMADA', 'COMPLETADA')
         AND ($1::timestamptz IS NULL OR fecha_reserva >= ($1::timestamptz)::date)
         AND ($2::timestamptz IS NULL OR fecha_reserva <= ($2::timestamptz)::date)
       GROUP BY DATE_TRUNC('week', fecha_reserva)
       ORDER BY semana ASC`,
      [fechaInicio, fechaFin]
    );

    let totalReservas = 0;
    let totalPersonas = 0;
    const ocupacionPorSemana = reservasRes.rows.map((r: any) => {
      const reservas = Number(r.reservas);
      const personas = Number(r.personas);
      totalReservas += reservas;
      totalPersonas += personas;
      const porcentajeOcupacion =
        aforoSemanal > 0 ? Number(((personas / aforoSemanal) * 100).toFixed(2)) : 0;
      return {
        semana: r.semana,
        reservas,
        personas,
        porcentajeOcupacion,
      };
    });

    const tasaOcupacionPromedioPorcentaje =
      ocupacionPorSemana.length > 0
        ? Number(
            (
              ocupacionPorSemana.reduce((acc, w) => acc + w.porcentajeOcupacion, 0) /
              ocupacionPorSemana.length
            ).toFixed(2)
          )
        : 0;

    return {
      ok: true,
      filtro: {
        periodo: periodoAplicado,
        fechaInicio,
        fechaFin,
      },
      poblacionGatos: {
        total: totalGatos,
        porEstado,
      },
      adopciones: {
        totalPostulaciones,
        postulacionesPorEstado,
        adopcionesExitosas,
        tasaConversionPorcentaje,
      },
      motivosRechazo: rechazosRes.rows.map((r: any) => ({
        motivo: r.motivo,
        total: Number(r.total),
      })),
      ocupacionSala: {
        aforoSemanalConfigurado: aforoSemanal,
        totalReservas,
        totalPersonas,
        tasaOcupacionPromedioPorcentaje,
        porSemana: ocupacionPorSemana,
      },
    };
  }
}

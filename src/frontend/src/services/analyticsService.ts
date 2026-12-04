import type {
    AnalyticsKpisResponse,
    FiltroAnalytics,
} from '../types/analytics'

/**
 * Obtiene métricas consolidadas de población, adopciones, rechazos y ocupación semanal.
 */
export async function obtenerAnalyticsKpis(
    filtro: FiltroAnalytics = { periodo: 'mensual' }
): Promise<AnalyticsKpisResponse> {
    const params = new URLSearchParams()
    if (filtro.periodo) params.set('periodo', filtro.periodo)
    if (filtro.fechaInicio) params.set('fechaInicio', filtro.fechaInicio)
    if (filtro.fechaFin) params.set('fechaFin', filtro.fechaFin)

    await new Promise((resolve) => setTimeout(resolve, 400))

    const periodoActivo = filtro.periodo || 'mensual'
    const factor =
        periodoActivo === 'mensual'
            ? 1
            : periodoActivo === 'trimestral'
                ? 3
                : periodoActivo === 'anual'
                    ? 10
                    : 12

    const totalPostulaciones = 14 * factor
    const adopcionesExitosas = 9 * factor
    const tasaConversionPorcentaje = Number(
        ((adopcionesExitosas / totalPostulaciones) * 100).toFixed(2)
    )

    return {
        ok: true,
        filtro: {
            periodo: periodoActivo,
            fechaInicio: filtro.fechaInicio || null,
            fechaFin: filtro.fechaFin || null,
        },
        poblacionGatos: {
            total: 24,
            porEstado: {
                DISPONIBLE: 11,
                ADOPTADO: 8,
                CUARENTENA: 3,
                ADOPCION: 2,
            },
        },
        adopciones: {
            totalPostulaciones,
            postulacionesPorEstado: {
                APROBADA: 9 * factor,
                EN_REVISION: 3 * factor,
                RECHAZADA: 2 * factor,
            },
            adopcionesExitosas,
            tasaConversionPorcentaje,
        },
        motivosRechazo: [
            {
                motivo: 'Ventanas y balcón sin mallas de protección instaladas',
                total: 4 * Math.max(1, Math.round(factor / 2)),
            },
            {
                motivo: 'Falta de acuerdo unánime entre los miembros del hogar',
                total: 2 * Math.max(1, Math.round(factor / 2)),
            },
            {
                motivo: 'Sin motivo especificado',
                total: 1 * Math.max(1, Math.round(factor / 2)),
            },
        ],
        ocupacionSala: {
            aforoSemanalConfigurado: 120,
            totalReservas: 38 * factor,
            totalPersonas: 86 * factor,
            tasaOcupacionPromedioPorcentaje: 71.67,
            porSemana: [
                { semana: '2026-11-02', reservas: 34, personas: 78, porcentajeOcupacion: 65.0 },
                { semana: '2026-11-09', reservas: 41, personas: 92, porcentajeOcupacion: 76.67 },
                { semana: '2026-11-16', reservas: 36, personas: 80, porcentajeOcupacion: 66.67 },
                { semana: '2026-11-23', reservas: 43, personas: 94, porcentajeOcupacion: 78.33 },
            ],
        },
    }
}
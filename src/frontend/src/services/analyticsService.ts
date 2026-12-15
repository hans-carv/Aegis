import { apiRequest } from './api'
import type {
    AnalyticsKpisResponse,
    FiltroAnalytics,
} from '../types/analytics'

/**
 * GET /api/admin/analytics/kpis
 * Obtiene métricas consolidadas reales de población, adopciones, rechazos y ocupación semanal desde PostgreSQL.
 */
export async function obtenerAnalyticsKpis(
    filtro: FiltroAnalytics = { periodo: 'mensual' }
): Promise<AnalyticsKpisResponse> {
    const params = new URLSearchParams()
    if (filtro.periodo) params.set('periodo', filtro.periodo)
    if (filtro.fechaInicio) params.set('fechaInicio', filtro.fechaInicio)
    if (filtro.fechaFin) params.set('fechaFin', filtro.fechaFin)

    const queryString = params.toString()
    const endpoint = queryString
        ? `/admin/analytics/kpis?${queryString}`
        : '/admin/analytics/kpis'

    return apiRequest<AnalyticsKpisResponse>(endpoint)
}
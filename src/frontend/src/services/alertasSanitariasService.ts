import { apiRequest } from './api'
import type { AlertasSanitariasResponse } from '../types/alertaSanitaria'

/**
 * GET /api/admin/alertas-sanitarias
 * Obtiene el semáforo de alertas sanitarias vencidas (rojo) y próximas 7 días (amarillo).
 */
export async function obtenerAlertasSanitarias(): Promise<AlertasSanitariasResponse> {
    return apiRequest<AlertasSanitariasResponse>('/admin/alertas-sanitarias')
}
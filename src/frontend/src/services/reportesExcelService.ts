import { getAuthToken } from './api'
import type { FiltroReporteExcel } from '../types/reporteExcel'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export class ReporteExcelApiError extends Error {
    status: number
    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

function extraerNombreArchivo(contentDisposition: string | null, fallback: string): string {
    if (!contentDisposition) return fallback
    const matchUtf8 = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i)
    if (matchUtf8?.[1]) return decodeURIComponent(matchUtf8[1].replace(/["']/g, '').trim())

    const matchSimple = contentDisposition.match(/filename="?([^";]+)"?/i)
    if (matchSimple?.[1]) return matchSimple[1].trim()

    return fallback
}

/**
 * GET /api/admin/reportes/exportar-excel
 * Descarga el libro de cálculo .xlsx real generado desde PostgreSQL aplicando los filtros seleccionados.
 */
export async function exportarReporteExcel(
    filtros: FiltroReporteExcel
): Promise<{ nombreArchivo: string }> {
    if (
        filtros.fechaInicio &&
        filtros.fechaFin &&
        filtros.fechaInicio > filtros.fechaFin
    ) {
        throw new ReporteExcelApiError(
            400,
            'La fecha inicial no puede ser posterior a la fecha final.'
        )
    }

    const params = new URLSearchParams()
    params.set('modulo', filtros.modulo)
    if (filtros.fechaInicio) params.set('fechaInicio', filtros.fechaInicio)
    if (filtros.fechaFin) params.set('fechaFin', filtros.fechaFin)
    if (filtros.estado && filtros.estado !== 'TODOS') {
        params.set('estado', filtros.estado)
    }

    const token = getAuthToken()
    const response = await fetch(
        `${API_BASE_URL}/admin/reportes/exportar-excel?${params.toString()}`,
        {
            method: 'GET',
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
    )

    if (!response.ok) {
        let mensaje = `Error al generar el reporte Excel (${response.status}).`
        try {
            const errData = await response.json()
            if (errData?.message) mensaje = errData.message
        } catch {
            // Ignorar si no viene JSON
        }
        throw new ReporteExcelApiError(response.status, mensaje)
    }

    const fechaHoy = new Date().toISOString().split('T')[0]
    const nombrePorDefecto = `Reporte_${filtros.modulo}_${fechaHoy}.xlsx`
    const nombreArchivo = extraerNombreArchivo(
        response.headers.get('Content-Disposition'),
        nombrePorDefecto
    )

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = nombreArchivo
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    return { nombreArchivo }
}
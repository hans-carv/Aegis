import type { FiltroReporteExcel } from '../types/reporteExcel'

export class ReporteExcelApiError extends Error {
    status: number
    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

/**
 * Descarga el libro de cálculo .xlsx aplicando los filtros seleccionados por la administradora.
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

    const fechaHoy = new Date().toISOString().split('T')[0]
    const nombrePorDefecto = `Reporte_${filtros.modulo}_${fechaHoy}.xlsx`

    // Simulación de generación de libro Excel en modo maqueta
    await new Promise((resolve) => setTimeout(resolve, 650))

    const resumenSimulado = [
        `REPORTE OPERATIVO SIMULADO (${filtros.modulo.toUpperCase()}) - PROYECTO TEO`,
        `Fecha de generación: ${fechaHoy}`,
        `Filtro fechaInicio: ${filtros.fechaInicio || 'Sin límite'}`,
        `Filtro fechaFin: ${filtros.fechaFin || 'Sin límite'}`,
        `Filtro estado: ${filtros.estado || 'TODOS'}`,
    ].join('\n')

    const blob = new Blob([resumenSimulado], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = nombrePorDefecto
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    return { nombreArchivo: nombrePorDefecto }
}
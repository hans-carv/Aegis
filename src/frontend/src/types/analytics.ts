export type PeriodoAnalytics = 'mensual' | 'trimestral' | 'anual' | 'todo'

export interface FiltroAnalytics {
    periodo?: PeriodoAnalytics
    fechaInicio?: string
    fechaFin?: string
}

export interface MotivoRechazoItem {
    motivo: string
    total: number
}

export interface OcupacionSemanaItem {
    semana: string
    reservas: number
    personas: number
    porcentajeOcupacion: number
}

export interface AnalyticsKpisResponse {
    ok: boolean
    filtro: {
        periodo: PeriodoAnalytics
        fechaInicio: string | null
        fechaFin: string | null
    }
    poblacionGatos: {
        total: number
        porEstado: Record<string, number>
    }
    adopciones: {
        totalPostulaciones: number
        postulacionesPorEstado: Record<string, number>
        adopcionesExitosas: number
        tasaConversionPorcentaje: number
    }
    motivosRechazo: MotivoRechazoItem[]
    ocupacionSala: {
        aforoSemanalConfigurado: number
        totalReservas: number
        totalPersonas: number
        tasaOcupacionPromedioPorcentaje: number
        porSemana: OcupacionSemanaItem[]
    }
}
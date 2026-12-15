export type CalificacionSeguimiento = 'satisfactorio' | 'con_observacion'

export interface SeguimientoPostAdopcion {
    id: string
    adopcion_id: string
    registrado_por: string
    observacion: string
    peso_kg: number | null
    estado_adaptacion: string | null
    evidencia_url: string
    calificacion: CalificacionSeguimiento | null
    calificado_por: string | null
    fecha_calificacion: string | null
    fecha_control: string
    created_at?: string
}

export interface RegistrarSeguimientoDto {
    observacion: string
    pesoKg?: number
    estadoAdaptacion?: string
    evidenciaFile?: File | null
    evidenciaUrl?: string
}
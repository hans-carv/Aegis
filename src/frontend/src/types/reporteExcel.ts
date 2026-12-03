export type ModuloReporteExcel = 'felinos' | 'adopciones' | 'visitas'

export interface FiltroReporteExcel {
    modulo: ModuloReporteExcel
    fechaInicio?: string
    fechaFin?: string
    estado?: string
}

export interface OpcionEstadoExportacion {
    valor: string
    etiqueta: string
}
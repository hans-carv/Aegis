export const COLUMNAS_PLANTILLA_FELINOS = [
    'codigo_felino',
    'nombre',
    'peso',
    'edad_meses',
    'sexo',
    'estado',
    'talla',
    'color_pelaje',
    'temperamento',
    'esterilizado',
] as const

export type ColumnaPlantillaFelino = (typeof COLUMNAS_PLANTILLA_FELINOS)[number]

export interface ErrorFilaImportacion {
    fila: number
    columna: string
    mensaje: string
}

export interface ResultadoImportacionExitosa {
    ok: true
    insertados: number
    codigos: string[]
}

export interface ResultadoImportacionConErrores {
    ok: false
    message: string
    errores?: ErrorFilaImportacion[]
}
export interface ControlInmunologicoResumen {
    tipo_control: 'VACUNA' | 'DESPARASITACION'
    nombre_biologico: string
    fecha_aplicacion: string
    fecha_proximo_refuerzo: string
    veterinario_responsable: string | null
}

export interface FelinoCarnetResumen {
    id: string
    nombre: string
    codigoFelino: string
    esterilizado: boolean
    resultadoVif: string
    resultadoVilef: string
}

export interface CarnetMedicoResumenDto {
    adopcionId: string
    fechaAdopcion: string
    adoptanteNombre: string
    felino: FelinoCarnetResumen
    estadoEsquemaVacunas: string
    vacunas: ControlInmunologicoResumen[]
    desparasitaciones: ControlInmunologicoResumen[]
    recomendacionesCuidado: string[]
}

export interface AdopcionConCarnetResumen {
    adopcionId: string
    gatoId: string
    felinoNombre: string
    codigoFelino: string
    fechaAdopcion: string
    adoptanteNombre: string
    adoptanteEmail: string
}
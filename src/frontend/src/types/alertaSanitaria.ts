export type NivelAlerta = 'vencida' | 'proximas_7_dias'

export type TipoAlertaSanitaria =
    | 'VACUNA'
    | 'DESPARASITACION'
    | 'CASTRACION_PENDIENTE'

export interface AdoptanteAlertaInfo {
    nombre: string
    email: string
    telefono: string | null
}

export interface AlertaSanitariaItem {
    idReferencia: string
    gatoId: string
    gatoNombre: string
    codigoFelino: string
    estadoFelino: string
    tipoAlerta: TipoAlertaSanitaria
    nivel: NivelAlerta
    color: 'rojo' | 'amarillo'
    detalle: string
    fechaObjetivo: string
    diasDiferencia: number
    adoptante: AdoptanteAlertaInfo | null
}

export interface AlertasSanitariasResponse {
    ok: boolean
    resumen: {
        totalPendientes: number
        vencidas: number
        proximas7Dias: number
    }
    vencidas: AlertaSanitariaItem[]
    proximas_7_dias: AlertaSanitariaItem[]
}
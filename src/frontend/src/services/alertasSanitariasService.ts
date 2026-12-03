import type {
    AlertaSanitariaItem,
    AlertasSanitariasResponse,
} from '../types/alertaSanitaria'

const HOY_ISO = new Date().toISOString().split('T')[0]

function sumarDiasISO(dias: number): string {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() + dias)
    return fecha.toISOString().split('T')[0]
}

const ALERTAS_VENCIDAS_MOCK: AlertaSanitariaItem[] = [
    {
        idReferencia: 'ctrl-101',
        gatoId: 'cat-01',
        gatoNombre: 'Oliver',
        codigoFelino: 'CAT-PUB-01',
        estadoFelino: 'ADOPTADO',
        tipoAlerta: 'VACUNA',
        nivel: 'vencida',
        color: 'rojo',
        detalle: 'Refuerzo vencido de Triple Felina (FVRCP) hace 4 días.',
        fechaObjetivo: sumarDiasISO(-4),
        diasDiferencia: -4,
        adoptante: {
            nombre: 'Camila Mendoza',
            email: 'cliente@teocatcafe.bo',
            telefono: '71931381',
        },
    },
    {
        idReferencia: 'cat-02',
        gatoId: 'cat-02',
        gatoNombre: 'Mía',
        codigoFelino: 'CAT-PUB-02',
        estadoFelino: 'ADOPTADO',
        tipoAlerta: 'CASTRACION_PENDIENTE',
        nivel: 'vencida',
        color: 'rojo',
        detalle: 'Cachorro adoptado alcanzó la edad recomendada (8 meses estimados) sin registro de esterilización.',
        fechaObjetivo: HOY_ISO,
        diasDiferencia: 0,
        adoptante: {
            nombre: 'Diego Paredes',
            email: 'diego.paredes@correo.com',
            telefono: '76543210',
        },
    },
]

const ALERTAS_PROXIMAS_MOCK: AlertaSanitariaItem[] = [
    {
        idReferencia: 'ctrl-204',
        gatoId: 'cat-03',
        gatoNombre: 'Thor',
        codigoFelino: 'CAT-PUB-03',
        estadoFelino: 'DISPONIBLE',
        tipoAlerta: 'DESPARASITACION',
        nivel: 'proximas_7_dias',
        color: 'amarillo',
        detalle: 'Próximo refuerzo de Desparasitación Interna vence en 3 días.',
        fechaObjetivo: sumarDiasISO(3),
        diasDiferencia: 3,
        adoptante: null,
    },
    {
        idReferencia: 'ctrl-209',
        gatoId: 'cat-04',
        gatoNombre: 'Luna',
        codigoFelino: 'CAT-PUB-05',
        estadoFelino: 'ADOPTADO',
        tipoAlerta: 'VACUNA',
        nivel: 'proximas_7_dias',
        color: 'amarillo',
        detalle: 'Refuerzo anual de Antirrábica Felina programado en 6 días.',
        fechaObjetivo: sumarDiasISO(6),
        diasDiferencia: 6,
        adoptante: {
            nombre: 'Valeria Suárez',
            email: 'valeria.suarez@correo.com',
            telefono: null,
        },
    },
]

/**
 * GET /api/admin/alertas-sanitarias
 * Obtiene el semáforo de alertas sanitarias vencidas (rojo) y próximas 7 días (amarillo).
 */
export async function obtenerAlertasSanitarias(): Promise<AlertasSanitariasResponse> {
    await new Promise((resolve) => setTimeout(resolve, 400))

    return {
        ok: true,
        resumen: {
            totalPendientes: ALERTAS_VENCIDAS_MOCK.length + ALERTAS_PROXIMAS_MOCK.length,
            vencidas: ALERTAS_VENCIDAS_MOCK.length,
            proximas7Dias: ALERTAS_PROXIMAS_MOCK.length,
        },
        vencidas: ALERTAS_VENCIDAS_MOCK,
        proximas_7_dias: ALERTAS_PROXIMAS_MOCK,
    }
}
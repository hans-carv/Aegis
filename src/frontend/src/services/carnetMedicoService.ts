import type {
    AdopcionConCarnetResumen,
    CarnetMedicoResumenDto,
} from '../types/carnetMedico'

export class CarnetMedicoApiError extends Error {
    status: number
    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

const RECOMENDACIONES_ESTANDAR: string[] = [
    'Mantener calendario anual de vacunación y desparasitación al día según indicación veterinaria.',
    'Proporcionar alimentación balanceada de acuerdo con la etapa de vida y agua fresca permanente.',
    'Conservar ambiente interior seguro con mallas protectoras en ventanas y balcones.',
    'Realizar controles veterinarios preventivos cada 6 meses y acudir a consulta ante cambios de apetito o conducta.',
]

const CARNETS_MOCK: Record<string, CarnetMedicoResumenDto> = {
    'adop-01': {
        adopcionId: 'adop-01',
        fechaAdopcion: '2026-11-20',
        adoptanteNombre: 'Camila Mendoza',
        felino: {
            id: 'cat-01',
            nombre: 'Oliver',
            codigoFelino: 'CAT-PUB-01',
            esterilizado: true,
            resultadoVif: 'NEGATIVO',
            resultadoVilef: 'NEGATIVO',
        },
        estadoEsquemaVacunas: 'Esquema al día',
        vacunas: [
            {
                tipo_control: 'VACUNA',
                nombre_biologico: 'Triple Felina (FVRCP)',
                fecha_aplicacion: '2026-09-15',
                fecha_proximo_refuerzo: '2027-09-15',
                veterinario_responsable: 'Dra. Valeria Rojas',
            },
            {
                tipo_control: 'VACUNA',
                nombre_biologico: 'Antirrábica Felina',
                fecha_aplicacion: '2026-10-05',
                fecha_proximo_refuerzo: '2027-10-05',
                veterinario_responsable: 'Dra. Valeria Rojas',
            },
        ],
        desparasitaciones: [
            {
                tipo_control: 'DESPARASITACION',
                nombre_biologico: 'Desparasitante Interno Amplio Espectro',
                fecha_aplicacion: '2026-11-10',
                fecha_proximo_refuerzo: '2027-02-10',
                veterinario_responsable: 'Dra. Valeria Rojas',
            },
        ],
        recomendacionesCuidado: RECOMENDACIONES_ESTANDAR,
    },
    'adop-02': {
        adopcionId: 'adop-02',
        fechaAdopcion: '2026-11-28',
        adoptanteNombre: 'Diego Paredes',
        felino: {
            id: 'cat-02',
            nombre: 'Mía',
            codigoFelino: 'CAT-PUB-02',
            esterilizado: false,
            resultadoVif: 'No registrado',
            resultadoVilef: 'No registrado',
        },
        estadoEsquemaVacunas: 'Esquema pendiente de inicio',
        vacunas: [],
        desparasitaciones: [],
        recomendacionesCuidado: RECOMENDACIONES_ESTANDAR,
    },
}

const ADOPCIONES_FORMALIZADAS_MOCK: AdopcionConCarnetResumen[] = [
    {
        adopcionId: 'adop-01',
        gatoId: 'cat-01',
        felinoNombre: 'Oliver',
        codigoFelino: 'CAT-PUB-01',
        fechaAdopcion: '2026-11-20',
        adoptanteNombre: 'Camila Mendoza',
        adoptanteEmail: 'cliente@teocatcafe.bo',
    },
    {
        adopcionId: 'adop-02',
        gatoId: 'cat-02',
        felinoNombre: 'Mía',
        codigoFelino: 'CAT-PUB-02',
        fechaAdopcion: '2026-11-28',
        adoptanteNombre: 'Diego Paredes',
        adoptanteEmail: 'diego.paredes@correo.com',
    },
]

/**
 * Lista adopciones formalizadas del usuario autenticado para MiPerfil.tsx
 */
export async function listarMisAdopcionesFormales(
    emailUsuario?: string
): Promise<AdopcionConCarnetResumen[]> {
    
    await new Promise((resolve) => setTimeout(resolve, 350))

    if (!emailUsuario) return []

    const propias = ADOPCIONES_FORMALIZADAS_MOCK.filter(
        (a) => a.adoptanteEmail.toLowerCase() === emailUsuario.toLowerCase()
    )
    return propias.length > 0 ? propias : [ADOPCIONES_FORMALIZADAS_MOCK[0]]
}

/**
 * Obtiene el resumen sanitario para la vista previa en UI.
 */
export async function obtenerResumenCarnetMedico(
    adopcionId: string,
    datosFallback?: {
        felinoNombre?: string
        codigoFelino?: string
        adoptanteNombre?: string
        fechaAdopcion?: string
    }
): Promise<CarnetMedicoResumenDto> {
    
    await new Promise((resolve) => setTimeout(resolve, 400))

    if (CARNETS_MOCK[adopcionId]) {
        return CARNETS_MOCK[adopcionId]
    }

    // Fallback dinámico para adopciones seleccionadas desde DirectorioAdoptantes
    return {
        adopcionId,
        fechaAdopcion: datosFallback?.fechaAdopcion || new Date().toISOString().split('T')[0],
        adoptanteNombre: datosFallback?.adoptanteNombre || 'Adoptante Registrado',
        felino: {
            id: adopcionId,
            nombre: datosFallback?.felinoNombre || 'Felino Adoptado',
            codigoFelino: datosFallback?.codigoFelino || 'CAT-ADOP',
            esterilizado: true,
            resultadoVif: 'NEGATIVO',
            resultadoVilef: 'NEGATIVO',
        },
        estadoEsquemaVacunas: 'Esquema pendiente de inicio',
        vacunas: [],
        desparasitaciones: [],
        recomendacionesCuidado: RECOMENDACIONES_ESTANDAR,
    }
}

/**
 * Descarga el carnet médico en formato PDF.
 * Endpoint: GET /api/adopciones/:id/carnet-medico-pdf
 */
export async function descargarCarnetMedicoPdf(
    adopcionId: string,
    codigoFelino = 'felino'
): Promise<void> {
    
    // Simulación de descarga en modo maqueta (genera un archivo descargable de prueba)
    await new Promise((resolve) => setTimeout(resolve, 650))

    const resumen = await obtenerResumenCarnetMedico(adopcionId)
    const contenidoSimulado = [
        '%PDF-1.4 (Simulación Vista Previa Carnet Sanitario - Proyecto Teo)',
        `Adopción: ${resumen.adopcionId}`,
        `Felino: ${resumen.felino.nombre} (${resumen.felino.codigoFelino})`,
        `Adoptante: ${resumen.adoptanteNombre}`,
        `Estado Vacunas: ${resumen.estadoEsquemaVacunas}`,
        `Esterilizado: ${resumen.felino.esterilizado ? 'Sí' : 'Pendiente'}`,
    ].join('\n')

    const blob = new Blob([contenidoSimulado], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `carnet-sanitario-${codigoFelino.toLowerCase()}.pdf`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
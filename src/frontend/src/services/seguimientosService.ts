import type {
    CalificacionSeguimiento,
    RegistrarSeguimientoDto,
    SeguimientoPostAdopcion,
} from '../types/seguimiento'

export class SeguimientoApiError extends Error {
    status: number
    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

// Datos simulados iniciales ordenados cronologicamente (ASC)
let seguimientosMock: SeguimientoPostAdopcion[] = [
    {
        id: 'seg-01',
        adopcion_id: 'adop-01',
        registrado_por: 'Camila Mendoza',
        observacion:
            'Primer control en casa: Oliver exploró toda la sala, usa su arenero sin problema y ya duerme en su cama junto a la ventana.',
        peso_kg: 4.15,
        estado_adaptacion: 'Muy tranquilo y curioso',
        evidencia_url:
            'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
        calificacion: 'satisfactorio',
        calificado_por: 'Administración Teo',
        fecha_calificacion: '2026-11-25',
        fecha_control: '2026-11-24',
    },
    {
        id: 'seg-02',
        adopcion_id: 'adop-01',
        registrado_por: 'Camila Mendoza',
        observacion:
            'Control mensual: mantiene buen apetito con su alimento balanceado y juega activamente por las tardes. Adjunto foto reciente.',
        peso_kg: 4.35,
        estado_adaptacion: 'Completamente adaptado al hogar',
        evidencia_url:
            'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80',
        calificacion: null,
        calificado_por: null,
        fecha_calificacion: null,
        fecha_control: '2026-12-02',
    },
]

/**
 * GET /api/adopciones/:id/seguimientos
 * Lista el historial cronológico de controles post-adopción
 */
export async function listarSeguimientosPorAdopcion(
    adopcionId: string
): Promise<SeguimientoPostAdopcion[]> {
    await new Promise((resolve) => setTimeout(resolve, 350))

    return seguimientosMock
        .filter((s) => s.adopcion_id === adopcionId)
        .sort((a, b) => a.fecha_control.localeCompare(b.fecha_control))
}

/**
 * POST /api/adopciones/:id/seguimientos
 * Registra un control periódico con observación y evidencia fotográfica
 */
export async function registrarSeguimientoPostAdopcion(
    adopcionId: string,
    dto: RegistrarSeguimientoDto,
    nombreRegistrador = 'Adoptante'
): Promise<SeguimientoPostAdopcion> {
    await new Promise((resolve) => setTimeout(resolve, 600))

    const observacionLimpia = dto.observacion?.trim() || ''
    if (!observacionLimpia) {
        throw new SeguimientoApiError(
            400,
            'La observación de bienestar es obligatoria para registrar el control.'
        )
    }

    if (!dto.evidenciaFile && !dto.evidenciaUrl?.trim()) {
        throw new SeguimientoApiError(
            400,
            'Debes adjuntar una fotografía de evidencia actual del felino.'
        )
    }

    if (dto.pesoKg !== undefined && (Number.isNaN(dto.pesoKg) || dto.pesoKg <= 0)) {
        throw new SeguimientoApiError(400, 'El peso debe ser mayor a 0.')
    }

    // En modo simulado generamos una URL local previsualizable para la foto seleccionada
    const urlPreview = dto.evidenciaFile
        ? URL.createObjectURL(dto.evidenciaFile)
        : dto.evidenciaUrl!.trim()

    const hoy = new Date().toISOString().split('T')[0]
    const nuevoRegistro: SeguimientoPostAdopcion = {
        id: `seg-${Date.now()}`,
        adopcion_id: adopcionId,
        registrado_por: nombreRegistrador,
        observacion: observacionLimpia,
        peso_kg: dto.pesoKg ?? null,
        estado_adaptacion: dto.estadoAdaptacion?.trim() || null,
        evidencia_url: urlPreview,
        calificacion: null,
        calificado_por: null,
        fecha_calificacion: null,
        fecha_control: hoy,
        created_at: new Date().toISOString(),
    }

    seguimientosMock = [...seguimientosMock, nuevoRegistro]
    return nuevoRegistro
}

/**
 * PATCH /api/admin/seguimientos/:id/calificacion
 * Permite a la administradora calificar un control como 'satisfactorio' o 'con_observacion'.
 */
export async function calificarSeguimientoAdmin(
    seguimientoId: string,
    calificacion: CalificacionSeguimiento,
    nombreAdmin = 'Administración Teo'
): Promise<SeguimientoPostAdopcion> {
    await new Promise((resolve) => setTimeout(resolve, 400))

    const idx = seguimientosMock.findIndex((s) => s.id === seguimientoId)
    if (idx === -1) {
        throw new SeguimientoApiError(404, 'Control de seguimiento no encontrado.')
    }

    const actualizado: SeguimientoPostAdopcion = {
        ...seguimientosMock[idx],
        calificacion,
        calificado_por: nombreAdmin,
        fecha_calificacion: new Date().toISOString().split('T')[0],
    }

    seguimientosMock[idx] = actualizado
    return actualizado
}
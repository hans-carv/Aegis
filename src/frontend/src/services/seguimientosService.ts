import { apiRequest, getAuthToken } from './api'
import type {
    CalificacionSeguimiento,
    RegistrarSeguimientoDto,
    SeguimientoPostAdopcion,
} from '../types/seguimiento'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

interface ApiEnvelope<T> {
    ok: boolean
    mensaje?: string
    data: T
}

export class SeguimientoApiError extends Error {
    status: number
    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

function normalizarSeguimiento(
    raw: any,
    fallbackRegistrador?: string,
    fallbackCalificador?: string
): SeguimientoPostAdopcion {
    return {
        id: raw.id,
        adopcion_id: raw.adopcion_id,
        registrado_por: raw.registrado_por_nombre || fallbackRegistrador || raw.registrado_por || 'Adoptante',
        observacion: raw.observacion || '',
        peso_kg: raw.peso_kg !== null && raw.peso_kg !== undefined ? Number(raw.peso_kg) : null,
        estado_adaptacion: raw.estado_adaptacion || null,
        evidencia_url: raw.evidencia_url || '',
        calificacion: raw.calificacion || null,
        calificado_por: raw.calificado_por
            ? fallbackCalificador || 'Administración'
            : null,
        fecha_calificacion: raw.fecha_calificacion
            ? String(raw.fecha_calificacion).slice(0, 10)
            : null,
        fecha_control: raw.fecha_control
            ? String(raw.fecha_control).slice(0, 10)
            : new Date().toISOString().slice(0, 10),
        created_at: raw.created_at,
    }
}

/**
 * GET /api/adopciones/:id/seguimientos
 * Lista el historial cronológico real de controles post-adopción desde PostgreSQL.
 */
export async function listarSeguimientosPorAdopcion(
    adopcionId: string
): Promise<SeguimientoPostAdopcion[]> {
    const res = await apiRequest<ApiEnvelope<any[]>>(
        `/adopciones/${encodeURIComponent(adopcionId)}/seguimientos`
    )
    const lista = Array.isArray(res.data) ? res.data : []
    return lista.map((item) => normalizarSeguimiento(item))
}

/**
 * POST /api/adopciones/:id/seguimientos
 * Registra un control periódico con observación y evidencia fotográfica (multipart/form-data o JSON).
 */
export async function registrarSeguimientoPostAdopcion(
    adopcionId: string,
    dto: RegistrarSeguimientoDto,
    nombreRegistrador = 'Adoptante'
): Promise<SeguimientoPostAdopcion> {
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

    const token = getAuthToken()

    if (dto.evidenciaFile) {
        const formData = new FormData()
        formData.append('observacion', observacionLimpia)
        if (dto.pesoKg !== undefined && !Number.isNaN(dto.pesoKg)) {
            formData.append('pesoKg', String(dto.pesoKg))
        }
        if (dto.estadoAdaptacion?.trim()) {
            formData.append('estadoAdaptacion', dto.estadoAdaptacion.trim())
        }
        formData.append('evidencia', dto.evidenciaFile)

        const response = await fetch(
            `${API_BASE_URL}/adopciones/${encodeURIComponent(adopcionId)}/seguimientos`,
            {
                method: 'POST',
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: formData,
            }
        )

        const json = await response.json().catch(() => null)
        if (!response.ok) {
            throw new SeguimientoApiError(
                response.status,
                json?.message || `Error ${response.status} al registrar el seguimiento.`
            )
        }

        return normalizarSeguimiento(json.data, nombreRegistrador)
    }

    const res = await apiRequest<ApiEnvelope<any>>(
        `/adopciones/${encodeURIComponent(adopcionId)}/seguimientos`,
        {
            method: 'POST',
            body: JSON.stringify({
                observacion: observacionLimpia,
                pesoKg: dto.pesoKg,
                estadoAdaptacion: dto.estadoAdaptacion?.trim() || undefined,
                evidenciaUrl: dto.evidenciaUrl?.trim(),
            }),
        }
    )

    return normalizarSeguimiento(res.data, nombreRegistrador)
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
    const res = await apiRequest<ApiEnvelope<any>>(
        `/admin/seguimientos/${encodeURIComponent(seguimientoId)}/calificacion`,
        {
            method: 'PATCH',
            body: JSON.stringify({ calificacion }),
        }
    )

    return normalizarSeguimiento(res.data, undefined, nombreAdmin)
}

/**
 * GET /api/seguimientos/:id/evidencia
 * Obtiene una URL visualizable (http directo o Blob URL descifrado con JWT).
 */
export async function resolverUrlEvidenciaSeguimiento(
    seguimientoId: string,
    evidenciaUrl: string
): Promise<string> {
    if (!evidenciaUrl) return ''
    if (evidenciaUrl.startsWith('http://') || evidenciaUrl.startsWith('https://') || evidenciaUrl.startsWith('blob:')) {
        return evidenciaUrl
    }

    const token = getAuthToken()
    const response = await fetch(
        `${API_BASE_URL}/seguimientos/${encodeURIComponent(seguimientoId)}/evidencia`,
        {
            method: 'GET',
            headers: {
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        }
    )

    if (!response.ok) return ''
    const blob = await response.blob()
    return URL.createObjectURL(blob)
}
import { apiRequest, getAuthToken } from './api'
import type {
    AdopcionConCarnetResumen,
    CarnetMedicoResumenDto,
} from '../types/carnetMedico'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

interface ApiEnvelope<T> {
    ok: boolean
    data: T
}

export class CarnetMedicoApiError extends Error {
    status: number
    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

/**
 * GET /api/adopciones/mias
 * Lista las adopciones formalizadas vigentes del usuario autenticado para MiPerfil.tsx
 */
export async function listarMisAdopcionesFormales(
    _emailUsuario?: string
): Promise<AdopcionConCarnetResumen[]> {
    const token = getAuthToken()
    if (!token) return []

    const res = await apiRequest<ApiEnvelope<AdopcionConCarnetResumen[]>>('/adopciones/mias')
    return Array.isArray(res.data) ? res.data : []
}

/**
 * GET /api/adopciones/:id/carnet-medico
 * Obtiene el resumen sanitario real desde PostgreSQL para la vista previa en UI.
 */
export async function obtenerResumenCarnetMedico(
    adopcionId: string,
    _datosFallback?: {
        felinoNombre?: string
        codigoFelino?: string
        adoptanteNombre?: string
        fechaAdopcion?: string
    }
): Promise<CarnetMedicoResumenDto> {
    const res = await apiRequest<ApiEnvelope<CarnetMedicoResumenDto>>(
        `/adopciones/${encodeURIComponent(adopcionId)}/carnet-medico`
    )
    return res.data
}

/**
 * GET /api/adopciones/:id/carnet-medico-pdf
 * Descarga el carnet médico real en formato PDF generado con PDFKit en el backend.
 */
export async function descargarCarnetMedicoPdf(
    adopcionId: string,
    codigoFelino = 'felino'
): Promise<void> {
    const token = getAuthToken()
    const response = await fetch(
        `${API_BASE_URL}/adopciones/${encodeURIComponent(adopcionId)}/carnet-medico-pdf`,
        {
            method: 'GET',
            headers: {
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        }
    )

    if (!response.ok) {
        let mensaje = `Error ${response.status} al descargar el carnet médico PDF.`
        try {
            const errJson = await response.json()
            if (errJson?.message) mensaje = errJson.message
        } catch {
            // Ignorar si la respuesta no es JSON
        }
        throw new CarnetMedicoApiError(response.status, mensaje)
    }

    const blob = await response.blob()
    const contentDisposition = response.headers.get('Content-Disposition') || ''
    const match = /filename="?([^";]+)"?/i.exec(contentDisposition)
    const filename = match?.[1] || `carnet-sanitario-${codigoFelino.toLowerCase()}.pdf`

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
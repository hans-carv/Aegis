import { getAuthToken } from './api'
import type {
    ErrorFilaImportacion,
    ResultadoImportacionExitosa,
} from '../types/importacionExcel'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export class ImportacionExcelApiError extends Error {
    status: number
    errores?: ErrorFilaImportacion[]

    constructor(status: number, message: string, errores?: ErrorFilaImportacion[]) {
        super(message)
        this.status = status
        this.errores = errores
    }
}

function extraerNombreArchivo(contentDisposition: string | null, fallback: string): string {
    if (!contentDisposition) return fallback
    const matchUtf8 = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i)
    if (matchUtf8?.[1]) return decodeURIComponent(matchUtf8[1].replace(/["']/g, '').trim())

    const matchSimple = contentDisposition.match(/filename="?([^";]+)"?/i)
    if (matchSimple?.[1]) return matchSimple[1].trim()

    return fallback
}

/**
 * GET /api/admin/reportes/plantilla-importacion
 * Descarga la plantilla oficial .xlsx generada por el backend.
 */
export async function descargarPlantillaImportacion(): Promise<{ nombreArchivo: string }> {
    const token = getAuthToken()
    const response = await fetch(`${API_BASE_URL}/admin/reportes/plantilla-importacion`, {
        method: 'GET',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    })

    if (!response.ok) {
        let mensaje = `Error al descargar la plantilla (${response.status}).`
        try {
            const errData = await response.json()
            if (errData?.message) mensaje = errData.message
        } catch {
            // Ignorar si no viene JSON
        }
        throw new ImportacionExcelApiError(response.status, mensaje)
    }

    const nombrePorDefecto = 'Plantilla_Importacion_Felinos.xlsx'
    const nombreArchivo = extraerNombreArchivo(
        response.headers.get('Content-Disposition'),
        nombrePorDefecto
    )

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = nombreArchivo
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    return { nombreArchivo }
}

/**
 * POST /api/admin/importar-excel
 * Envía el archivo multipart bajo el campo 'archivo' y ejecuta la importación transaccional en PostgreSQL.
 */
export async function importarFelinosDesdeExcel(
    archivo: File
): Promise<ResultadoImportacionExitosa> {
    if (!archivo.name.toLowerCase().endsWith('.xlsx')) {
        throw new ImportacionExcelApiError(
            400,
            'Formato de archivo no válido. Solo se permiten libros de Excel con extensión .xlsx.'
        )
    }

    const formData = new FormData()
    formData.append('archivo', archivo)

    const token = getAuthToken()
    const response = await fetch(`${API_BASE_URL}/admin/importar-excel`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
    })

    const isJson = response.headers.get('content-type')?.includes('application/json')
    const data = isJson ? await response.json() : null

    if (!response.ok) {
        throw new ImportacionExcelApiError(
            response.status,
            data?.message || `Error al importar el archivo (${response.status}).`,
            data?.errores
        )
    }

    return data as ResultadoImportacionExitosa
}
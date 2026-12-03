import type {
    ErrorFilaImportacion,
    ResultadoImportacionExitosa,
} from '../types/importacionExcel'

export class ImportacionExcelApiError extends Error {
    status: number
    errores?: ErrorFilaImportacion[]

    constructor(status: number, message: string, errores?: ErrorFilaImportacion[]) {
        super(message)
        this.status = status
        this.errores = errores
    }
}

/**
 * GET /api/admin/reportes/plantilla-importacion
 * Descarga la plantilla oficial vacía Plantilla_Importacion_Felinos.xlsx
 */
export async function descargarPlantillaImportacion(): Promise<{ nombreArchivo: string }> {
    const nombrePorDefecto = 'Plantilla_Importacion_Felinos.xlsx'
    // Simulación de descarga en modo maqueta
    await new Promise((resolve) => setTimeout(resolve, 500))

    const encabezadoCsvSimulado = [
        'codigo_felino,nombre,peso,edad_meses,sexo,estado,talla,color_pelaje,temperamento,esterilizado',
        '# Plantilla simulada - Al conectar con backend se descargará el libro ExcelJS real (.xlsx)',
    ].join('\n')

    const blob = new Blob([encabezadoCsvSimulado], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = nombrePorDefecto
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    return { nombreArchivo: nombrePorDefecto }
}

/**
 * POST /api/admin/importar-excel
 * Envía el archivo multipart bajo el campo 'archivo' y valida fila por fila.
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

    // Simulación de validación transaccional en modo maqueta
    await new Promise((resolve) => setTimeout(resolve, 900))

    const nombreLower = archivo.name.toLowerCase()

    if (nombreLower.includes('corrupto')) {
        throw new ImportacionExcelApiError(
            400,
            'El archivo .xlsx está corrupto o no contiene las columnas obligatorias (codigo_felino, nombre, peso, edad_meses).'
        )
    }

    if (
        nombreLower.includes('error') ||
        nombreLower.includes('duplicado') ||
        nombreLower.includes('invalido')
    ) {
        throw new ImportacionExcelApiError(
            422,
            'La validación detectó inconsistencias en 3 filas. Se aplicó rollback transaccional: ningún registro fue guardado en la base de datos.',
            [
                {
                    fila: 3,
                    columna: 'codigo_felino',
                    mensaje: 'El código "CAT-PUB-01" ya existe registrado en la base de datos.',
                },
                {
                    fila: 5,
                    columna: 'peso',
                    mensaje: 'El peso debe ser un número positivo mayor a 0 (valor recibido: -1.5).',
                },
                {
                    fila: 5,
                    columna: 'sexo',
                    mensaje: 'El sexo debe ser MACHO o HEMBRA.',
                },
                {
                    fila: 8,
                    columna: 'nombre',
                    mensaje: 'El nombre del felino es obligatorio y no puede estar vacío.',
                },
            ]
        )
    }

    return {
        ok: true,
        insertados: 4,
        codigos: ['CAT-HIST-101', 'CAT-HIST-102', 'CAT-HIST-103', 'CAT-HIST-104'],
    }
}
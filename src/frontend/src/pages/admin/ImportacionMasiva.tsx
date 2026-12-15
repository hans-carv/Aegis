import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Link } from 'react-router'
import {
    AlertCircle, AlertTriangle, CheckCircle2, Download, FileSpreadsheet, FileWarning,
    Info, RotateCcw, ShieldAlert, Sparkles, Trash2, UploadCloud, X
} from 'lucide-react'
import {
    descargarPlantillaImportacion,
    importarFelinosDesdeExcel,
    ImportacionExcelApiError,
} from '../../services/importarExcelService'
import {
    COLUMNAS_PLANTILLA_FELINOS,
    type ErrorFilaImportacion,
    type ResultadoImportacionExitosa,
} from '../../types/importacionExcel'

const COLUMNAS_OBLIGATORIAS = new Set(['codigo_felino', 'nombre', 'peso', 'edad_meses'])

function formatearTamano(bytes: number) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function ImportacionMasiva() {
    const [descargandoPlantilla, setDescargandoPlantilla] = useState(false)
    const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null)
    const [arrastrando, setArrastrando] = useState(false)
    const [procesando, setProcesando] = useState(false)

    // Resultados de la última ejecución
    const [resultadoExito, setResultadoExito] = useState<ResultadoImportacionExitosa | null>(null)
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
    const [erroresFilas, setErroresFilas] = useState<ErrorFilaImportacion[]>([])

    const inputFileRef = useRef<HTMLInputElement | null>(null)

    // Toast flotante con auto-cierre 
    const [toast, setToast] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)

    useEffect(() => {
        if (!toast) return
        const timer = setTimeout(() => setToast(null), 3500)
        return () => clearTimeout(timer)
    }, [toast])

    async function manejarDescargaPlantilla() {
        setDescargandoPlantilla(true)
        try {
            const { nombreArchivo } = await descargarPlantillaImportacion()
            setToast({
                tipo: 'ok',
                texto: `Plantilla "${nombreArchivo}" descargada correctamente.`,
            })
        } catch (err) {
            setToast({
                tipo: 'error',
                texto:
                    err instanceof Error
                        ? err.message
                        : 'No se pudo descargar la plantilla de importación.',
            })
        } finally {
            setDescargandoPlantilla(false)
        }
    }

    function validarYAsignarArchivo(file?: File) {
        if (!file) return

        if (!file.name.toLowerCase().endsWith('.xlsx')) {
            setToast({
                tipo: 'error',
                texto: 'Solo se admiten archivos de Microsoft Excel con extensión .xlsx.',
            })
            return
        }

        if (file.size > 10 * 1024 * 1024) {
            setToast({
                tipo: 'error',
                texto: 'El archivo supera el límite máximo permitido de 10 MB.',
            })
            return
        }

        setArchivoSeleccionado(file)
        setResultadoExito(null)
        setErrorGeneral(null)
        setErroresFilas([])
    }

    function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
        validarYAsignarArchivo(e.target.files?.[0])
    }

    function handleDrop(e: DragEvent<HTMLDivElement>) {
        e.preventDefault()
        setArrastrando(false)
        validarYAsignarArchivo(e.dataTransfer.files?.[0])
    }

    function limpiarSeleccion() {
        setArchivoSeleccionado(null)
        setResultadoExito(null)
        setErrorGeneral(null)
        setErroresFilas([])
        if (inputFileRef.current) inputFileRef.current.value = ''
    }

    async function manejarProcesarLote() {
        if (!archivoSeleccionado) return

        setProcesando(true)
        setResultadoExito(null)
        setErrorGeneral(null)
        setErroresFilas([])

        try {
            const res = await importarFelinosDesdeExcel(archivoSeleccionado)
            setResultadoExito(res)
            setToast({
                tipo: 'ok',
                texto: `Importación completada: ${res.insertados} felinos registrados.`,
            })
        } catch (err) {
            if (err instanceof ImportacionExcelApiError) {
                setErrorGeneral(err.message)
                if (err.errores && err.errores.length > 0) {
                    setErroresFilas(err.errores)
                }
                setToast({
                    tipo: 'error',
                    texto:
                        err.status === 422
                            ? `Lote rechazado con ${err.errores?.length || 0} observaciones (Rollback aplicado).`
                            : err.message,
                })
            } else {
                const msg =
                    err instanceof Error ? err.message : 'Error inesperado al importar el archivo.'
                setErrorGeneral(msg)
                setToast({ tipo: 'error', texto: msg })
            }
        } finally {
            setProcesando(false)
        }
    }

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
            {/* Cabecera */}
            <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="font-heading text-2xl font-bold tracking-tight text-marino sm:text-3xl">
                        Importación Masiva de Felinos (.xlsx)
                    </h1>
                    <p className="mt-1 text-sm text-marino/75">
                        Migra registros históricos de felinos desde hojas de cálculo estandarizadas con validación transaccional fila por fila.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={manejarDescargaPlantilla}
                    disabled={descargandoPlantilla}
                    className="inline-flex items-center gap-2 self-start rounded-xl bg-marino px-4 py-2.5 text-xs font-bold text-crema shadow-xs transition hover:bg-marino/90 disabled:opacity-65 cursor-pointer"
                >
                    <Download className="h-4 w-4 text-celeste" />
                    <span>
                        {descargandoPlantilla
                            ? 'Descargando plantilla...'
                            : 'Descargar plantilla oficial (.xlsx)'}
                    </span>
                </button>
            </header>

            {/* Paso 1: Especificación de la plantilla oficial */}
            <section
                aria-labelledby="titulo-estructura-plantilla"
                className="rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70 space-y-4"
            >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-beige/60 pb-3">
                    <h2
                        id="titulo-estructura-plantilla"
                        className="flex items-center gap-2 font-heading text-base font-bold text-marino"
                    >
                        <Info className="h-4 w-4 text-cafe" />
                        Paso 1: Estructura de la plantilla oficial (Hoja: Plantilla_Felinos)
                    </h2>
                    <span className="text-xs font-semibold text-marino/65">
                        4 columnas obligatorias · 6 columnas opcionales
                    </span>
                </div>

                <div className="flex flex-wrap gap-2">
                    {COLUMNAS_PLANTILLA_FELINOS.map((col) => {
                        const esObligatoria = COLUMNAS_OBLIGATORIAS.has(col)
                        return (
                            <span
                                key={col}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-xs font-semibold ring-1 ${esObligatoria
                                        ? 'bg-celeste/35 text-marino ring-celeste'
                                        : 'bg-crema/60 text-marino/80 ring-beige'
                                    }`}
                            >
                                <span>{col}</span>
                                {esObligatoria && (
                                    <span className="rounded bg-marino px-1.5 py-0.2 text-[10px] font-sans font-bold text-crema">
                                        Obligatoria
                                    </span>
                                )}
                            </span>
                        )
                    })}
                </div>

                <div className="grid gap-3 rounded-xl bg-crema/50 p-3.5 text-xs text-marino/80 ring-1 ring-beige/60 sm:grid-cols-3">
                    <p>
                        <strong className="text-marino">peso / edad_meses:</strong> deben ser valores numéricos positivos (edad entera en meses).
                    </p>
                    <p>
                        <strong className="text-marino">sexo / estado:</strong> sexo admite{' '}
                        <code className="font-mono font-bold">MACHO</code> o{' '}
                        <code className="font-mono font-bold">HEMBRA</code>. Estado admite{' '}
                        <code className="font-mono font-bold">CUARENTENA</code>,{' '}
                        <code className="font-mono font-bold">DISPONIBLE</code>,{' '}
                        <code className="font-mono font-bold">ADOPCION</code> o{' '}
                        <code className="font-mono font-bold">ADOPTADO</code>.
                    </p>
                    <p>
                        <strong className="text-marino">esterilizado:</strong> acepta{' '}
                        <code className="font-mono font-bold">SI</code>,{' '}
                        <code className="font-mono font-bold">TRUE</code> o{' '}
                        <code className="font-mono font-bold">1</code>. Los códigos duplicados cancelan todo el lote.
                    </p>
                </div>
            </section>

            {/* Paso 2: Carga de archivo Excel (.xlsx) */}
            <section
                aria-labelledby="titulo-carga-archivo"
                className="rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70 space-y-4"
            >
                <div className="flex items-center justify-between border-b border-beige/60 pb-3">
                    <h2
                        id="titulo-carga-archivo"
                        className="flex items-center gap-2 font-heading text-base font-bold text-marino"
                    >
                        <UploadCloud className="h-4 w-4 text-cafe" />
                        Paso 2: Subir archivo de lote (.xlsx)
                    </h2>
                    <span className="text-xs text-marino/65">Tamaño máximo: 10 MB</span>
                </div>

                {!archivoSeleccionado ? (
                    <div
                        onDragOver={(e) => {
                            e.preventDefault()
                            setArrastrando(true)
                        }}
                        onDragLeave={() => setArrastrando(false)}
                        onDrop={handleDrop}
                        onClick={() => inputFileRef.current?.click()}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition ${arrastrando
                                ? 'border-marino bg-celeste/20'
                                : 'border-beige bg-crema/35 hover:border-marino hover:bg-crema/60'
                            }`}
                    >
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                            <FileSpreadsheet className="h-7 w-7" />
                        </div>
                        <p className="mt-3 font-heading text-base font-bold text-marino">
                            Arrastra aquí tu planilla Excel (.xlsx) o haz clic para seleccionarla
                        </p>
                        <p className="mt-1 max-w-md text-xs text-marino/65">
                            Para probar errores de validación en modo simulado, sube un archivo con la palabra{' '}
                            <strong>&quot;error&quot;</strong> o <strong>&quot;duplicado&quot;</strong> en su nombre.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col justify-between gap-4 rounded-2xl bg-crema/60 p-4 ring-1 ring-beige sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3.5">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white">
                                <FileSpreadsheet className="h-6 w-6" />
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-marino">
                                    {archivoSeleccionado.name}
                                </p>
                                <p className="text-xs text-marino/70">
                                    Tamaño: <strong>{formatearTamano(archivoSeleccionado.size)}</strong> · Listo para validar e importar
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                                type="button"
                                disabled={procesando}
                                onClick={limpiarSeleccion}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-beige bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Quitar archivo</span>
                            </button>

                            <button
                                type="button"
                                disabled={procesando}
                                onClick={manejarProcesarLote}
                                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-65 cursor-pointer"
                            >
                                <Sparkles className="h-4 w-4" />
                                <span>
                                    {procesando ? 'Validando lote...' : 'Validar e importar lote'}
                                </span>
                            </button>
                        </div>
                    </div>
                )}

                <input
                    ref={inputFileRef}
                    type="file"
                    accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={handleInputChange}
                    className="hidden"
                />
            </section>

            {/* Paso 3A: Resultado Exitoso */}
            {resultadoExito && (
                <section
                    aria-live="polite"
                    className="rounded-3xl border border-green-300 bg-green-50/90 p-6 shadow-sm space-y-4"
                >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-700 text-white">
                                <CheckCircle2 className="h-6 w-6" />
                            </div>
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-green-800">
                                    Importación Transaccional Exitosa (HTTP 201)
                                </span>
                                <h2 className="font-heading text-xl font-bold text-green-950">
                                    Se insertaron {resultadoExito.insertados} felinos correctamente
                                </h2>
                                <p className="mt-0.5 text-xs text-green-900/85">
                                    Todos los registros superaron las reglas de integridad y ya están disponibles en el catálogo administrativo.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={limpiarSeleccion}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-green-900 ring-1 ring-green-300 hover:bg-green-100 cursor-pointer"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Importar otro lote</span>
                            </button>

                            <Link
                                to="/admin/clinica"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-marino px-4 py-2 text-xs font-bold text-crema hover:bg-marino/90"
                            >
                                <span>Ver felinos registrados</span>
                            </Link>
                        </div>
                    </div>

                    {resultadoExito.codigos.length > 0 && (
                        <div className="rounded-2xl bg-white/90 p-4 ring-1 ring-green-200">
                            <p className="mb-2 text-xs font-bold text-marino">
                                Códigos asignados en este lote:
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {resultadoExito.codigos.map((cod) => (
                                    <span
                                        key={cod}
                                        className="rounded-lg bg-green-100 px-2.5 py-1 font-mono text-xs font-bold text-green-900"
                                    >
                                        {cod}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* Paso 3B: Reporte de Errores por Fila y Rollback */}
            {errorGeneral && (
                <section
                    role="alert"
                    className="rounded-3xl border border-red-300 bg-red-50/90 p-6 shadow-sm space-y-4"
                >
                    <div className="flex items-start gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-700 text-white">
                            <ShieldAlert className="h-6 w-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-red-800">
                                Lote Rechazado · Rollback Transaccional Aplicado
                            </span>
                            <h2 className="font-heading text-lg font-bold text-red-950">
                                No se importó ningún registro
                            </h2>
                            <p className="mt-1 text-xs font-medium text-red-900">{errorGeneral}</p>
                        </div>
                    </div>

                    {erroresFilas.length > 0 && (
                        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-red-200">
                            <div className="flex items-center justify-between border-b border-red-100 bg-red-100/60 px-4 py-2.5 text-xs font-bold text-red-950">
                                <span className="flex items-center gap-1.5">
                                    <FileWarning className="h-4 w-4 text-red-700" />
                                    Detalle de observaciones por fila ({erroresFilas.length})
                                </span>
                                <span>Corrige el Excel y vuelve a subirlo</span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-beige/60 bg-crema/60 font-bold uppercase tracking-wider text-marino/75">
                                            <th className="w-24 px-4 py-2.5">Fila Excel</th>
                                            <th className="w-44 px-4 py-2.5">Columna</th>
                                            <th className="px-4 py-2.5">Detalle del error</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-beige/40">
                                        {erroresFilas.map((err, idx) => (
                                            <tr key={`${err.fila}-${err.columna}-${idx}`} className="hover:bg-red-50/40">
                                                <td className="px-4 py-3 font-mono font-bold text-red-800">
                                                    Fila #{err.fila}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="rounded-lg bg-crema px-2.5 py-1 font-mono font-semibold text-marino ring-1 ring-beige">
                                                        {err.columna}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-marino/90">
                                                    <span className="inline-flex items-start gap-1.5">
                                                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
                                                        <span>{err.mensaje}</span>
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* Toast flotante temporal */}
            {toast && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`fixed right-5 bottom-5 z-60 flex max-w-sm items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-xl ring-1 ${toast.tipo === 'ok'
                            ? 'bg-marino text-crema ring-celeste/40'
                            : 'bg-red-700 text-white ring-red-400'
                        }`}
                >
                    {toast.tipo === 'ok' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-celeste" />
                    ) : (
                        <AlertCircle className="h-4 w-4 shrink-0 text-red-200" />
                    )}
                    <span className="flex-1">{toast.texto}</span>
                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        aria-label="Cerrar notificación"
                        className="rounded-lg p-1 opacity-75 hover:opacity-100 cursor-pointer"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}
        </div>
    )
}
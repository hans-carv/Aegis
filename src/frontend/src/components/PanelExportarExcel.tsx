import { useEffect, useState } from 'react'
import {
    AlertCircle, Calendar, CheckCircle2, FileSpreadsheet, Filter, RotateCcw, X
} from 'lucide-react'
import { exportarReporteExcel, ReporteExcelApiError } from '../services/reportesExcelService'
import type { ModuloReporteExcel, OpcionEstadoExportacion } from '../types/reporteExcel'

interface PanelExportarExcelProps {
    modulo: ModuloReporteExcel
    tituloModulo: string
    etiquetaFecha: string
    opcionesEstado: OpcionEstadoExportacion[]
}

export default function PanelExportarExcel({
    modulo,
    tituloModulo,
    etiquetaFecha,
    opcionesEstado,
}: PanelExportarExcelProps) {
    const [fechaInicio, setFechaInicio] = useState('')
    const [fechaFin, setFechaFin] = useState('')
    const [estado, setEstado] = useState('')
    const [exportando, setExportando] = useState(false)

    const [toast, setToast] = useState<{
        tipo: 'ok' | 'error'
        texto: string
    } | null>(null)

    useEffect(() => {
        if (!toast) return
        const timer = setTimeout(() => setToast(null), 3500)
        return () => clearTimeout(timer)
    }, [toast])

    const hayFiltrosActivos = Boolean(fechaInicio || fechaFin || estado)

    function limpiarFiltros() {
        setFechaInicio('')
        setFechaFin('')
        setEstado('')
    }

    async function manejarExportar() {
        if (fechaInicio && fechaFin && fechaInicio > fechaFin) {
            setToast({
                tipo: 'error',
                texto: 'La fecha inicial no puede ser mayor que la fecha final.',
            })
            return
        }

        setExportando(true)
        setToast(null)
        try {
            const { nombreArchivo } = await exportarReporteExcel({
                modulo,
                ...(fechaInicio ? { fechaInicio } : {}),
                ...(fechaFin ? { fechaFin } : {}),
                ...(estado ? { estado } : {}),
            })
            setToast({
                tipo: 'ok',
                texto: `Archivo "${nombreArchivo}" generado y descargado correctamente.`,
            })
        } catch (err) {
            if (err instanceof ReporteExcelApiError && err.status === 403) {
                setToast({
                    tipo: 'error',
                    texto: 'Acceso denegado (HTTP 403): solo administración puede exportar reportes.',
                })
            } else {
                setToast({
                    tipo: 'error',
                    texto:
                        err instanceof Error
                            ? err.message
                            : 'No se pudo exportar el archivo Excel (.xlsx).',
                })
            }
        } finally {
            setExportando(false)
        }
    }

    return (
        <>
            <section
                aria-label={`Exportar reporte Excel de ${tituloModulo}`}
                className="rounded-2xl bg-white p-4 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70"
            >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    {/* Selectores de filtro del archivo */}
                    <div className="grid flex-1 gap-3 sm:grid-cols-3">
                        <div>
                            <label
                                htmlFor={`excel-inicio-${modulo}`}
                                className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-marino/70"
                            >
                                <Calendar className="h-3.5 w-3.5 text-cafe" />
                                <span>{etiquetaFecha} (Desde)</span>
                            </label>
                            <input
                                id={`excel-inicio-${modulo}`}
                                type="date"
                                value={fechaInicio}
                                max={fechaFin || undefined}
                                onChange={(e) => setFechaInicio(e.target.value)}
                                className="h-9 w-full rounded-xl border border-beige bg-crema/35 px-3 text-xs text-marino outline-none focus:border-marino focus:bg-white focus:ring-2 focus:ring-celeste"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor={`excel-fin-${modulo}`}
                                className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-marino/70"
                            >
                                <Calendar className="h-3.5 w-3.5 text-cafe" />
                                <span>{etiquetaFecha} (Hasta)</span>
                            </label>
                            <input
                                id={`excel-fin-${modulo}`}
                                type="date"
                                value={fechaFin}
                                min={fechaInicio || undefined}
                                onChange={(e) => setFechaFin(e.target.value)}
                                className="h-9 w-full rounded-xl border border-beige bg-crema/35 px-3 text-xs text-marino outline-none focus:border-marino focus:bg-white focus:ring-2 focus:ring-celeste"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor={`excel-estado-${modulo}`}
                                className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-marino/70"
                            >
                                <Filter className="h-3.5 w-3.5 text-cafe" />
                                <span>Estado en reporte</span>
                            </label>
                            <select
                                id={`excel-estado-${modulo}`}
                                value={estado}
                                onChange={(e) => setEstado(e.target.value)}
                                className="h-9 w-full rounded-xl border border-beige bg-crema/35 px-3 text-xs font-medium text-marino outline-none focus:border-marino focus:bg-white focus:ring-2 focus:ring-celeste"
                            >
                                <option value="">Todos los estados</option>
                                {opcionesEstado.map((opt) => (
                                    <option key={opt.valor} value={opt.valor}>
                                        {opt.etiqueta}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Botones de acción */}
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        {hayFiltrosActivos && (
                            <button
                                type="button"
                                onClick={limpiarFiltros}
                                disabled={exportando}
                                title="Limpiar filtros de exportación"
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-beige bg-crema/60 px-3 text-xs font-semibold text-marino/80 transition hover:bg-crema hover:text-marino cursor-pointer"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Limpiar</span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={manejarExportar}
                            disabled={exportando}
                            className="inline-flex h-9 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-65 cursor-pointer"
                        >
                            <FileSpreadsheet className="h-4 w-4" />
                            <span>
                                {exportando ? 'Generando .xlsx...' : 'Exportar a Excel (.xlsx)'}
                            </span>
                        </button>
                    </div>
                </div>
            </section>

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
        </>
    )
}
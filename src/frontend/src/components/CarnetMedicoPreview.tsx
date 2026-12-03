import { useEffect, useState } from 'react'
import {
    AlertCircle, Calendar, Cat, CheckCircle2, Download, FileCheck2,
    HeartHandshake, ShieldAlert, ShieldCheck, Sparkles, Stethoscope, Syringe, X,
} from 'lucide-react'
import {
    CarnetMedicoApiError,
    descargarCarnetMedicoPdf,
} from '../services/carnetMedicoService'
import type { CarnetMedicoResumenDto } from '../types/carnetMedico'

interface CarnetMedicoPreviewProps {
    carnet: CarnetMedicoResumenDto
    cargando?: boolean
    errorCarga?: string | null
    accesoDenegado?: boolean
    onClose?: () => void
}

function formatearFechaCorta(fecha?: string) {
    if (!fecha || fecha === 'N/A') return 'N/A'
    try {
        const parte = fecha.includes('T') ? fecha.split('T')[0] : fecha
        const [y, m, d] = parte.split('-').map(Number)
        if (!y || !m || !d) return fecha
        return new Date(y, m - 1, d).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
    } catch {
        return fecha
    }
}

export default function CarnetMedicoPreview({
    carnet,
    cargando = false,
    errorCarga = null,
    accesoDenegado = false,
    onClose,
}: CarnetMedicoPreviewProps) {
    const [descargando, setDescargando] = useState(false)
    const [toast, setToast] = useState<{
        tipo: 'ok' | 'error'
        texto: string
    } | null>(null)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && onClose) {
                onClose()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        document.body.style.overflow = 'hidden'

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            document.body.style.overflow = ''
        }
    }, [onClose])

    // Auto-ocultar notificación Toast despues de 3.5 segundos
    useEffect(() => {
        if (!toast) return
        const timer = setTimeout(() => {
            setToast(null)
        }, 3500)
        return () => clearTimeout(timer)
    }, [toast])

    async function manejarDescargaPdf() {
        setDescargando(true)
        setToast(null)
        try {
            await descargarCarnetMedicoPdf(carnet.adopcionId, carnet.felino.codigoFelino)
            setToast({
                tipo: 'ok',
                texto: `Carnet sanitario de ${carnet.felino.nombre} (${carnet.felino.codigoFelino}) descargado en PDF.`,
            })
        } catch (err) {
            if (err instanceof CarnetMedicoApiError && err.status === 403) {
                setToast({
                    tipo: 'error',
                    texto: 'Acceso denegado (HTTP 403): solo el adoptante legítimo o la administración pueden descargar este carnet.',
                })
            } else {
                setToast({
                    tipo: 'error',
                    texto:
                        err instanceof Error
                            ? err.message
                            : 'No se pudo descargar el carnet sanitario en PDF.',
                })
            }
        } finally {
            setDescargando(false)
        }
    }

    const sinVacunas = carnet.vacunas.length === 0

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-marino/55 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-carnet"
            onClick={() => onClose?.()}
        >
            {/* Contenedor del Modal */}
            <div
                className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-beige"
                onClick={(e) => e.stopPropagation()}
            >
                {cargando ? (
                    <div className="space-y-4 p-6">
                        <div className="h-16 animate-pulse rounded-2xl bg-crema/80" />
                        <div className="h-28 animate-pulse rounded-2xl bg-crema/60" />
                        <div className="h-32 animate-pulse rounded-2xl bg-crema/60" />
                    </div>
                ) : accesoDenegado ? (
                    <div
                        role="alert"
                        className="relative flex flex-col items-center justify-center bg-red-50/80 p-10 text-center"
                    >
                        {onClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Cerrar modal"
                                className="absolute top-4 right-4 rounded-xl p-2 text-red-700 hover:bg-red-100 cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        )}
                        <ShieldAlert className="h-10 w-10 text-red-600" />
                        <h3 className="mt-3 font-heading text-lg font-bold text-red-900">
                            Acceso no autorizado (HTTP 403)
                        </h3>
                        <p className="mt-1 max-w-md text-xs text-red-800">
                            Solo la administradora o el usuario registrado como adoptante legítimo de este felino pueden visualizar y descargar su carnet sanitario.
                        </p>
                    </div>
                ) : errorCarga ? (
                    <div
                        role="alert"
                        className="relative flex items-start gap-3 bg-red-50 p-6 text-sm text-red-900"
                    >
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                        <div className="flex-1">
                            <p className="font-bold">No se pudo cargar el carnet sanitario</p>
                            <p className="mt-0.5 text-xs">{errorCarga}</p>
                        </div>
                        {onClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Cerrar modal"
                                className="rounded-xl p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        )}
                    </div>
                ) : (
                    <article>
                        {/* Cabecera Oficial del Carnet con Botón Descargar y Botón X */}
                        <div className="sticky top-0 z-10 flex flex-col justify-between gap-4 bg-marino px-6 py-5 text-crema sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3.5 pr-8 sm:pr-0">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-celeste/20 text-celeste ring-1 ring-celeste/40">
                                    <FileCheck2 className="h-6 w-6" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-bold uppercase tracking-widest text-celeste">
                                        Documento Sanitario Oficial
                                    </span>
                                    <h3 id="titulo-modal-carnet" className="font-heading text-xl font-bold text-white">
                                        Carnet Médico de {carnet.felino.nombre}
                                    </h3>
                                    <p className="text-xs text-crema/80">
                                        Código felino: <strong>{carnet.felino.codigoFelino}</strong> <br />
                                        Adoptado el{' '}
                                        {formatearFechaCorta(carnet.fechaAdopcion)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 self-end sm:self-center">
                                <button
                                    type="button"
                                    disabled={descargando}
                                    onClick={manejarDescargaPdf}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-celeste px-4 py-2.5 text-xs font-bold text-marino shadow-sm transition hover:bg-celeste/90 disabled:opacity-65 cursor-pointer"
                                >
                                    <Download className="h-4 w-4" />
                                    <span>{descargando ? 'Generando PDF...' : 'Descargar Carnet PDF'}</span>
                                </button>

                                {onClose && (
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        aria-label="Cerrar vista previa"
                                        title="Cerrar (Esc)"
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-crema transition hover:bg-white/20 hover:text-white cursor-pointer"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="space-y-6 p-6">
                            {/* Bloque 1: Identificación y Estado Clínico General */}
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="rounded-2xl bg-crema/55 p-3.5 ring-1 ring-beige/70">
                                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cafe">
                                        <HeartHandshake className="h-3.5 w-3.5" />
                                        Adoptante responsable
                                    </p>
                                    <p className="mt-1 text-sm font-bold text-marino">{carnet.adoptanteNombre}</p>
                                </div>

                                <div className="rounded-2xl bg-crema/55 p-3.5 ring-1 ring-beige/70">
                                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cafe">
                                        <Cat className="h-3.5 w-3.5" />
                                        Estado de castración
                                    </p>
                                    <p className="mt-1">
                                        {carnet.felino.esterilizado ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">
                                                <ShieldCheck className="h-3.5 w-3.5" />
                                                Esterilizado / Castrado
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-cafe">
                                                Pendiente / No esterilizado
                                            </span>
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-2xl bg-crema/55 p-3.5 ring-1 ring-beige/70">
                                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cafe">
                                        <Stethoscope className="h-3.5 w-3.5" />
                                        Descarte VIF / ViLeF
                                    </p>
                                    <p className="mt-1 text-xs font-bold text-marino">
                                        VIF: {carnet.felino.resultadoVif} <br />
                                        ViLeF: {carnet.felino.resultadoVilef}
                                    </p>
                                </div>

                                <div className="rounded-2xl bg-crema/55 p-3.5 ring-1 ring-beige/70">
                                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cafe">
                                        <Syringe className="h-3.5 w-3.5" />
                                        Esquema vacunal
                                    </p>
                                    <p className="mt-1">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${sinVacunas
                                                    ? 'bg-amber-100 text-cafe'
                                                    : 'bg-celeste/45 text-marino'
                                                }`}
                                        >
                                            {sinVacunas ? 'Esquema pendiente de inicio' : carnet.estadoEsquemaVacunas}
                                        </span>
                                    </p>
                                </div>
                            </div>

                            {/* Bloque 2: Vacunas Aplicadas */}
                            <section aria-labelledby="sec-vacunas-carnet" className="space-y-3">
                                <div className="flex items-center justify-between border-b border-beige/60 pb-2">
                                    <h4
                                        id="sec-vacunas-carnet"
                                        className="flex items-center gap-2 font-heading text-base font-bold text-marino"
                                    >
                                        <Syringe className="h-4 w-4 text-cafe" />
                                        Vacunas aplicadas y próximos refuerzos
                                    </h4>
                                    <span className="text-xs font-semibold text-marino/65">
                                        {carnet.vacunas.length} {carnet.vacunas.length === 1 ? 'registro' : 'registros'}
                                    </span>
                                </div>

                                {sinVacunas ? (
                                    <div className="rounded-2xl border border-dashed border-beige bg-crema/40 p-5 text-center">
                                        <p className="text-sm font-bold text-cafe">Esquema pendiente de inicio</p>
                                        <p className="mt-1 text-xs text-marino/70">
                                            Este felino aún no registra vacunas aplicadas en el refugio. Consulta con tu veterinario para iniciar su calendario.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded-2xl border border-beige/70">
                                        <table className="w-full border-collapse text-left text-xs">
                                            <thead>
                                                <tr className="bg-crema/80 font-bold uppercase tracking-wider text-marino/75">
                                                    <th className="px-4 py-2.5">Vacuna / Biológico</th>
                                                    <th className="px-4 py-2.5">Fecha aplicación</th>
                                                    <th className="px-4 py-2.5">Próximo refuerzo</th>
                                                    <th className="px-4 py-2.5">Profesional</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-beige/40">
                                                {carnet.vacunas.map((v, idx) => (
                                                    <tr key={`${v.nombre_biologico}-${idx}`} className="hover:bg-crema/30">
                                                        <td className="px-4 py-3 font-bold text-marino">{v.nombre_biologico}</td>
                                                        <td className="px-4 py-3 text-marino/80">
                                                            {formatearFechaCorta(v.fecha_aplicacion)}
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-cafe">
                                                            <span className="inline-flex items-center gap-1">
                                                                <Calendar className="h-3.5 w-3.5" />
                                                                {formatearFechaCorta(v.fecha_proximo_refuerzo)}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-marino/75">
                                                            {v.veterinario_responsable || 'Equipo veterinario Teo'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>

                            {/* Bloque 3: Desparasitaciones */}
                            <section aria-labelledby="sec-desparasitaciones-carnet" className="space-y-3">
                                <div className="flex items-center justify-between border-b border-beige/60 pb-2">
                                    <h4
                                        id="sec-desparasitaciones-carnet"
                                        className="flex items-center gap-2 font-heading text-base font-bold text-marino"
                                    >
                                        <ShieldCheck className="h-4 w-4 text-cafe" />
                                        Control de desparasitaciones
                                    </h4>
                                    <span className="text-xs font-semibold text-marino/65">
                                        {carnet.desparasitaciones.length}{' '}
                                        {carnet.desparasitaciones.length === 1 ? 'registro' : 'registros'}
                                    </span>
                                </div>

                                {carnet.desparasitaciones.length === 0 ? (
                                    <p className="rounded-2xl bg-crema/40 px-4 py-3 text-xs text-marino/75 ring-1 ring-beige/60">
                                        No se registran desparasitaciones previas. Se recomienda programar desparasitación preventiva con su veterinario de cabecera.
                                    </p>
                                ) : (
                                    <div className="overflow-x-auto rounded-2xl border border-beige/70">
                                        <table className="w-full border-collapse text-left text-xs">
                                            <thead>
                                                <tr className="bg-crema/80 font-bold uppercase tracking-wider text-marino/75">
                                                    <th className="px-4 py-2.5">Producto / Biológico</th>
                                                    <th className="px-4 py-2.5">Fecha aplicación</th>
                                                    <th className="px-4 py-2.5">Próximo refuerzo</th>
                                                    <th className="px-4 py-2.5">Profesional</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-beige/40">
                                                {carnet.desparasitaciones.map((d, idx) => (
                                                    <tr key={`${d.nombre_biologico}-${idx}`} className="hover:bg-crema/30">
                                                        <td className="px-4 py-3 font-bold text-marino">{d.nombre_biologico}</td>
                                                        <td className="px-4 py-3 text-marino/80">
                                                            {formatearFechaCorta(d.fecha_aplicacion)}
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-cafe">
                                                            <span className="inline-flex items-center gap-1">
                                                                <Calendar className="h-3.5 w-3.5" />
                                                                {formatearFechaCorta(d.fecha_proximo_refuerzo)}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-marino/75">
                                                            {d.veterinario_responsable || 'Equipo veterinario Teo'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>

                            {/* Bloque 4: Recomendaciones de Cuidado */}
                            <section
                                aria-labelledby="sec-recomendaciones-carnet"
                                className="rounded-2xl bg-celeste/20 p-4 ring-1 ring-celeste/60"
                            >
                                <h4
                                    id="sec-recomendaciones-carnet"
                                    className="flex items-center gap-2 font-heading text-sm font-bold text-marino"
                                >
                                    <Sparkles className="h-4 w-4 text-cafe" />
                                    Recomendaciones generales de cuidado en hogar
                                </h4>

                                {carnet.recomendacionesCuidado.length === 0 ? (
                                    <p className="mt-2 text-xs text-marino/75">
                                        Mantener controles veterinarios periódicos y alimentación adecuada.
                                    </p>
                                ) : (
                                    <ul className="mt-2.5 space-y-1.5 text-xs text-marino/85">
                                        {carnet.recomendacionesCuidado.map((rec, idx) => (
                                            <li key={idx} className="flex items-start gap-2">
                                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-marino" />
                                                <span>{rec}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        </div>
                    </article>
                )}
            </div>

            {/* Notificación Toast flotante con auto-cierre */}
            {toast && (
                <div
                    role="status"
                    aria-live="polite"
                    onClick={(e) => e.stopPropagation()}
                    className={`fixed right-5 bottom-5 z-60 flex max-w-sm items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-xl ring-1 transition-all ${toast.tipo === 'ok'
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
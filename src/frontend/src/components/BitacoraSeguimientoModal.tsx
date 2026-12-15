import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import {
    AlertCircle, AlertTriangle, Calendar, Camera, CheckCircle2, ClipboardCheck, 
    Clock, HeartPulse, ImagePlus, Scale, Send, Sparkles, Trash2, X,
} from 'lucide-react'
import {
    calificarSeguimientoAdmin,
    listarSeguimientosPorAdopcion,
    registrarSeguimientoPostAdopcion,
    resolverUrlEvidenciaSeguimiento,
} from '../services/seguimientosService'
import type {
    CalificacionSeguimiento,
    SeguimientoPostAdopcion,
} from '../types/seguimiento'

interface BitacoraSeguimientoModalProps {
    abierto: boolean
    onCerrar: () => void
    adopcionId: string
    felinoNombre: string
    codigoFelino: string
    adoptanteNombre: string
    rolVista: 'ADOPTANTE' | 'ADMIN'
    nombreUsuarioActual?: string
    vinculoVigente?: boolean
}

function formatearFecha(fechaISO?: string) {
    if (!fechaISO) return '—'
    try {
        const parte = fechaISO.includes('T') ? fechaISO.split('T')[0] : fechaISO
        const [y, m, d] = parte.split('-').map(Number)
        if (!y || !m || !d) return fechaISO
        return new Date(y, m - 1, d).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
    } catch {
        return fechaISO
    }
}

export default function BitacoraSeguimientoModal({
    abierto,
    onCerrar,
    adopcionId,
    felinoNombre,
    codigoFelino,
    adoptanteNombre,
    rolVista,
    nombreUsuarioActual,
    vinculoVigente = true,
}: BitacoraSeguimientoModalProps) {
    const [seguimientos, setSeguimientos] = useState<SeguimientoPostAdopcion[]>([])
    const [cargandoLista, setCargandoLista] = useState(true)

    // Estados del formulario (Adoptante)
    const [observacion, setObservacion] = useState('')
    const [pesoKg, setPesoKg] = useState('')
    const [estadoAdaptacion, setEstadoAdaptacion] = useState('')
    const [archivoFoto, setArchivoFoto] = useState<File | null>(null)
    const [previewFoto, setPreviewFoto] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false)
    const inputFileRef = useRef<HTMLInputElement | null>(null)

    // Estado de calificación (Admin)
    const [calificandoId, setCalificandoId] = useState<string | null>(null)

    // Notificación Toast flotante con auto-cierre
    const [toast, setToast] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)

    useEffect(() => {
        if (!abierto) return

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onCerrar()
        }
        window.addEventListener('keydown', handleKeyDown)
        document.body.style.overflow = 'hidden'

        setCargandoLista(true)
        listarSeguimientosPorAdopcion(adopcionId)
            .then(async (items) => {
                const conImagenes = await Promise.all(
                    items.map(async (item) => ({
                        ...item,
                        evidencia_url: await resolverUrlEvidenciaSeguimiento(item.id, item.evidencia_url),
                    }))
                )
                setSeguimientos(conImagenes)
            })
            .catch((err) =>
                setToast({
                    tipo: 'error',
                    texto: err instanceof Error ? err.message : 'Error al cargar la bitácora.',
                })
            )
            .finally(() => setCargandoLista(false))

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            document.body.style.overflow = ''
        }
    }, [abierto, adopcionId, onCerrar])

    // Auto-ocultar Toast a los 3.5 segundos
    useEffect(() => {
        if (!toast) return
        const timer = setTimeout(() => setToast(null), 3500)
        return () => clearTimeout(timer)
    }, [toast])

    // Limpiar URL temporal al cambiar foto
    useEffect(() => {
        return () => {
            if (previewFoto && previewFoto.startsWith('blob:')) {
                URL.revokeObjectURL(previewFoto)
            }
        }
    }, [previewFoto])

    if (!abierto) return null

    function manejarSeleccionFoto(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return

        if (!file.type.startsWith('image/')) {
            setToast({
                tipo: 'error',
                texto: 'Selecciona un archivo de imagen válido (JPG, PNG o WEBP).',
            })
            return
        }

        if (file.size > 10 * 1024 * 1024) {
            setToast({
                tipo: 'error',
                texto: 'La fotografía supera el límite máximo de 10 MB.',
            })
            return
        }

        setArchivoFoto(file)
        setPreviewFoto(URL.createObjectURL(file))
    }

    function limpiarFoto() {
        setArchivoFoto(null)
        setPreviewFoto(null)
        if (inputFileRef.current) inputFileRef.current.value = ''
    }

    async function manejarEnviarControl(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        if (!observacion.trim()) {
            setToast({
                tipo: 'error',
                texto: 'Escribe una observación sobre el estado y bienestar del felino.',
            })
            return
        }

        if (!archivoFoto) {
            setToast({
                tipo: 'error',
                texto: 'Adjunta una fotografía actual del gato en su hogar.',
            })
            return
        }

        const pesoNumerico = pesoKg.trim() ? Number(pesoKg) : undefined
        if (pesoNumerico !== undefined && (Number.isNaN(pesoNumerico) || pesoNumerico <= 0)) {
            setToast({
                tipo: 'error',
                texto: 'Ingresa un peso válido mayor a 0 kg.',
            })
            return
        }

        setEnviando(true)
        try {
            const nuevo = await registrarSeguimientoPostAdopcion(
                adopcionId,
                {
                    observacion: observacion.trim(),
                    pesoKg: pesoNumerico,
                    estadoAdaptacion: estadoAdaptacion.trim() || undefined,
                    evidenciaFile: archivoFoto,
                },
                nombreUsuarioActual || adoptanteNombre
            )

            const urlVisualizable = await resolverUrlEvidenciaSeguimiento(
                nuevo.id,
                nuevo.evidencia_url
            )
            nuevo.evidencia_url = urlVisualizable || previewFoto || nuevo.evidencia_url

            setSeguimientos((prev) => [...prev, nuevo])
            setObservacion('')
            setPesoKg('')
            setEstadoAdaptacion('')
            limpiarFoto()

            setToast({
                tipo: 'ok',
                texto: 'Reporte de seguimiento registrado correctamente.',
            })
        } catch (err) {
            setToast({
                tipo: 'error',
                texto: err instanceof Error ? err.message : 'No se pudo registrar el seguimiento.',
            })
        } finally {
            setEnviando(false)
        }
    }

    async function manejarCalificacion(
        seguimientoId: string,
        calificacion: CalificacionSeguimiento
    ) {
        setCalificandoId(seguimientoId)
        try {
            const actualizado = await calificarSeguimientoAdmin(
                seguimientoId,
                calificacion,
                nombreUsuarioActual || 'Administración Teo'
            )
            setSeguimientos((prev) =>
                prev.map((s) =>
                    s.id === seguimientoId
                        ? { ...actualizado, evidencia_url: s.evidencia_url }
                        : s
                )
            )
            setToast({
                tipo: 'ok',
                texto:
                    calificacion === 'satisfactorio'
                        ? 'Control marcado como Satisfactorio.'
                        : 'Control marcado Con Observación para seguimiento.',
            })
        } catch (err) {
            setToast({
                tipo: 'error',
                texto: err instanceof Error ? err.message : 'No se pudo guardar la calificación.',
            })
        } finally {
            setCalificandoId(null)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-marino/55 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-seguimiento"
            onClick={onCerrar}
        >
            <div
                className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-beige"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Cabecera fija del modal */}
                <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-marino px-6 py-5 text-crema">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-celeste/20 text-celeste ring-1 ring-celeste/40">
                            <HeartPulse className="h-6 w-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-widest text-celeste">
                                Acompañamiento Post-Adopción - Bitácora Continua
                            </span>
                            <h2 id="titulo-modal-seguimiento" className="font-heading text-xl font-bold text-white">
                                Seguimiento de {felinoNombre} ({codigoFelino})
                            </h2>
                            <p className="text-xs text-crema/80">
                                Adoptante: <strong>{adoptanteNombre}</strong> | {' '}
                                {rolVista === 'ADMIN' ? 'Vista de auditoría y validación' : 'Registro de bienestar y evidencia'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onCerrar}
                        aria-label="Cerrar bitácora"
                        title="Cerrar (Esc)"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-crema transition hover:bg-white/20 hover:text-white cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="space-y-6 p-6">
                    {/* Formulario de nuevo reporte (Solo visible en vista Adoptante cuando el vínculo está vigente) */}
                    {rolVista === 'ADOPTANTE' && vinculoVigente && (
                        <form
                            onSubmit={manejarEnviarControl}
                            className="space-y-4 rounded-2xl bg-crema/60 p-5 ring-1 ring-beige"
                        >
                            <div className="flex items-center justify-between border-b border-beige/60 pb-2.5">
                                <h3 className="flex items-center gap-2 font-heading text-base font-bold text-marino">
                                    <Camera className="h-4 w-4 text-cafe" />
                                    Registrar nuevo control de bienestar
                                </h3>
                                <span className="text-[11px] font-semibold text-cafe">
                                    Campos con * son obligatorios
                                </span>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                {/* Columna izquierda: Evidencia fotográfica */}
                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-marino">
                                        Fotografía actual del felino en su hogar *
                                    </label>

                                    {!previewFoto ? (
                                        <div
                                            onClick={() => inputFileRef.current?.click()}
                                            className="flex h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-beige bg-white p-4 text-center transition hover:border-marino hover:bg-celeste/10"
                                        >
                                            <ImagePlus className="h-8 w-8 text-cafe" />
                                            <p className="mt-2 text-xs font-bold text-marino">
                                                Haz clic para subir una foto actual
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-marino/60">
                                                JPG, PNG | Máximo 10 MB
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="relative h-44 overflow-hidden rounded-2xl border border-beige bg-marino/5">
                                            <img
                                                src={previewFoto}
                                                alt="Vista previa de evidencia"
                                                className="h-full w-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={limpiarFoto}
                                                className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-xl bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-md hover:bg-red-700 cursor-pointer"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                <span>Cambiar</span>
                                            </button>
                                        </div>
                                    )}

                                    <input
                                        ref={inputFileRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={manejarSeleccionFoto}
                                        className="hidden"
                                    />
                                </div>

                                {/* Columna derecha: Peso, Estado de adaptación y Observación */}
                                <div className="space-y-3">
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="pesoKg" className="block text-xs font-bold text-marino mb-1">
                                                Peso actual (kg){' '}
                                                <span className="font-normal text-marino/60">(opcional)</span>
                                            </label>
                                            <div className="relative">
                                                <Scale className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-marino/50" />
                                                <input
                                                    id="pesoKg"
                                                    type="number"
                                                    step="0.01"
                                                    min="0.1"
                                                    max="30"
                                                    placeholder="Ej. 4.25"
                                                    value={pesoKg}
                                                    onChange={(e) => setPesoKg(e.target.value)}
                                                    className="h-9 w-full rounded-xl border border-beige bg-white pr-3 pl-8 text-xs text-marino outline-none focus:border-marino focus:ring-2 focus:ring-celeste"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="estadoAdaptacion"
                                                className="block text-xs font-bold text-marino mb-1"
                                            >
                                                Estado de adaptación{' '}
                                                <span className="font-normal text-marino/60">(opcional)</span>
                                            </label>
                                            <input
                                                id="estadoAdaptacion"
                                                type="text"
                                                maxLength={100}
                                                placeholder="Ej. Juguetón y adaptado"
                                                value={estadoAdaptacion}
                                                onChange={(e) => setEstadoAdaptacion(e.target.value)}
                                                className="h-9 w-full rounded-xl border border-beige bg-white px-3 text-xs text-marino outline-none focus:border-marino focus:ring-2 focus:ring-celeste"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="observacionBienestar"
                                            className="block text-xs font-bold text-marino mb-1"
                                        >
                                            Observaciones de bienestar, alimentación y conducta *
                                        </label>
                                        <textarea
                                            id="observacionBienestar"
                                            rows={4}
                                            placeholder="Cuéntanos cómo se encuentra el gatito, su alimentación, ánimo y convivencia..."
                                            value={observacion}
                                            onChange={(e) => setObservacion(e.target.value)}
                                            className="w-full rounded-xl border border-beige bg-white p-3 text-xs text-marino outline-none focus:border-marino focus:ring-2 focus:ring-celeste"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-1">
                                <button
                                    type="submit"
                                    disabled={enviando}
                                    className="inline-flex items-center gap-2 rounded-xl bg-marino px-5 py-2.5 text-xs font-bold text-crema transition hover:bg-marino/90 disabled:opacity-65 cursor-pointer"
                                >
                                    <Send className="h-3.5 w-3.5" />
                                    <span>{enviando ? 'Guardando reporte...' : 'Enviar reporte de seguimiento'}</span>
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Historial Cronológico (Timeline) */}
                    <section aria-labelledby="titulo-historial-seguimientos" className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-beige/60 pb-2.5">
                            <h3
                                id="titulo-historial-seguimientos"
                                className="flex items-center gap-2 font-heading text-base font-bold text-marino"
                            >
                                <Sparkles className="h-4 w-4 text-cafe" />
                                Historial cronológico de controles
                            </h3>
                            <span className="rounded-full bg-crema px-3 py-0.5 text-xs font-bold text-cafe ring-1 ring-beige">
                                {seguimientos.length}{' '}
                                {seguimientos.length === 1 ? 'control registrado' : 'controles registrados'}
                            </span>
                        </div>

                        {cargandoLista ? (
                            <div className="space-y-3">
                                {[1, 2].map((n) => (
                                    <div
                                        key={n}
                                        className="h-36 animate-pulse rounded-2xl bg-crema/70 ring-1 ring-beige/50"
                                    />
                                ))}
                            </div>
                        ) : seguimientos.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-beige bg-crema/40 p-10 text-center">
                                <HeartPulse className="h-10 w-10 text-beige" />
                                <p className="mt-2 font-heading text-base font-bold text-marino">
                                    Aún no hay controles registrados
                                </p>
                                <p className="mt-1 max-w-md text-xs text-marino/70">
                                    {rolVista === 'ADOPTANTE'
                                        ? 'Registra el primer control fotográfico arriba para iniciar la bitácora de bienestar.'
                                        : 'El adoptante todavía no ha cargado reportes periódicos para este felino.'}
                                </p>
                            </div>
                        ) : (
                            <div className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-0.5 before:bg-beige/80 sm:before:left-5">
                                {seguimientos.map((seg, idx) => {
                                    const esSatisfactorio = seg.calificacion === 'satisfactorio'
                                    const esConObs = seg.calificacion === 'con_observacion'

                                    return (
                                        <article
                                            key={seg.id}
                                            className="relative pl-10 sm:pl-12"
                                        >
                                            {/* Marcador del timeline */}
                                            <span
                                                className={`absolute top-4 left-2 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ring-4 ring-white sm:left-3 ${esSatisfactorio
                                                        ? 'bg-green-600 text-white'
                                                        : esConObs
                                                            ? 'bg-amber-500 text-white'
                                                            : 'bg-marino text-crema'
                                                    }`}
                                            >
                                                {idx + 1}
                                            </span>

                                            <div className="overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-beige/80">
                                                <div className="grid gap-4 p-4 sm:grid-cols-[190px_1fr]">
                                                    {/* Fotografía de evidencia */}
                                                    <div className="h-40 overflow-hidden rounded-xl bg-crema ring-1 ring-beige/60 sm:h-full sm:min-h-37.5">
                                                        {seg.evidencia_url ? (
                                                            <img
                                                                src={seg.evidencia_url}
                                                                alt={`Control ${idx + 1} de ${felinoNombre}`}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center text-xs text-marino/50">
                                                                Sin vista previa
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Detalle del control */}
                                                    <div className="flex flex-col justify-between gap-3">
                                                        <div>
                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                                                    <span className="inline-flex items-center gap-1 font-bold text-marino">
                                                                        <Calendar className="h-3.5 w-3.5 text-cafe" />
                                                                        {formatearFecha(seg.fecha_control)}
                                                                    </span>

                                                                    {seg.peso_kg !== null && (
                                                                        <span className="inline-flex items-center gap-1 rounded-full bg-celeste/35 px-2.5 py-0.5 font-bold text-marino">
                                                                            <Scale className="h-3 w-3" />
                                                                            {Number(seg.peso_kg).toFixed(2)} kg
                                                                        </span>
                                                                    )}

                                                                    {seg.estado_adaptacion && (
                                                                        <span className="rounded-full bg-crema px-2.5 py-0.5 font-semibold text-cafe ring-1 ring-beige">
                                                                            {seg.estado_adaptacion}
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                {/* Estado de revisión */}
                                                                {esSatisfactorio ? (
                                                                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800 ring-1 ring-green-300">
                                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                                        Satisfactorio
                                                                    </span>
                                                                ) : esConObs ? (
                                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 ring-1 ring-amber-300">
                                                                        <AlertTriangle className="h-3.5 w-3.5" />
                                                                        Con observación
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex items-center gap-1 rounded-full bg-crema px-2.5 py-0.5 text-xs font-semibold text-marino/70 ring-1 ring-beige">
                                                                        <Clock className="h-3.5 w-3.5" />
                                                                        Pendiente de revisión
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <p className="mt-2.5 text-xs leading-relaxed text-marino/85">
                                                                {seg.observacion}
                                                            </p>
                                                        </div>

                                                        {/* Pie de tarjeta: Auditoría o botones de calificación para Admin */}
                                                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige/50 pt-2.5 text-[11px] text-marino/65">
                                                            <span>
                                                                Registrado por <strong>{seg.registrado_por}</strong>
                                                                {seg.calificado_por && seg.fecha_calificacion && (
                                                                    <>
                                                                        {' | '}Revisado por <strong>{seg.calificado_por}</strong> (
                                                                        {formatearFecha(seg.fecha_calificacion)})
                                                                    </>
                                                                )}
                                                            </span>

                                                            {rolVista === 'ADMIN' && (
                                                                <div className="flex items-center gap-2">
                                                                    <button
                                                                        type="button"
                                                                        disabled={calificandoId === seg.id || esSatisfactorio}
                                                                        onClick={() =>
                                                                            manejarCalificacion(seg.id, 'satisfactorio')
                                                                        }
                                                                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${esSatisfactorio
                                                                                ? 'bg-green-700 text-white'
                                                                                : 'bg-green-50 text-green-800 ring-1 ring-green-300 hover:bg-green-100'
                                                                            } disabled:opacity-65`}
                                                                    >
                                                                        <ClipboardCheck className="h-3.5 w-3.5" />
                                                                        <span>Satisfactorio</span>
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        disabled={calificandoId === seg.id || esConObs}
                                                                        onClick={() =>
                                                                            manejarCalificacion(seg.id, 'con_observacion')
                                                                        }
                                                                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${esConObs
                                                                                ? 'bg-amber-600 text-white'
                                                                                : 'bg-amber-50 text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100'
                                                                            } disabled:opacity-65`}
                                                                    >
                                                                        <AlertTriangle className="h-3.5 w-3.5" />
                                                                        <span>Con observación</span>
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        )}
                    </section>
                </div>
            </div>

            {/* Toast flotante temporal (3.5s) */}
            {toast && (
                <div
                    role="status"
                    aria-live="polite"
                    onClick={(e) => e.stopPropagation()}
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
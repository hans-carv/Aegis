import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
    AlertTriangle, BellRing, Calendar, CheckCircle2, Clock, ExternalLink,
    Mail, Phone, RefreshCw, Scissors, Search, ShieldCheck, Syringe, User
} from 'lucide-react'
import { obtenerAlertasSanitarias } from '../../services/alertasSanitariasService'
import type {
    AlertaSanitariaItem,
    AlertasSanitariasResponse,
    NivelAlerta,
    TipoAlertaSanitaria,
} from '../../types/alertaSanitaria'

const ETIQUETA_TIPO: Record<TipoAlertaSanitaria, { label: string; icon: typeof Syringe }> = {
    VACUNA: { label: 'Vacuna / Refuerzo', icon: Syringe },
    DESPARASITACION: { label: 'Desparasitación', icon: ShieldCheck },
    CASTRACION_PENDIENTE: { label: 'Castración pendiente', icon: Scissors },
}

export default function AlertasSanitarias() {
    const [datos, setDatos] = useState<AlertasSanitariasResponse | null>(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [filtroNivel, setFiltroNivel] = useState<'TODAS' | NivelAlerta>('TODAS')
    const [filtroTipo, setFiltroTipo] = useState<'TODOS' | TipoAlertaSanitaria>('TODOS')
    const [busqueda, setBusqueda] = useState('')

    function cargarAlertas() {
        setCargando(true)
        setError(null)
        obtenerAlertasSanitarias()
            .then(setDatos)
            .catch((err) =>
                setError(
                    err instanceof Error
                        ? err.message
                        : 'No se pudieron consultar las alertas sanitarias.'
                )
            )
            .finally(() => setCargando(false))
    }

    useEffect(() => {
        cargarAlertas()
    }, [])

    const todasLasAlertas = useMemo<AlertaSanitariaItem[]>(() => {
        if (!datos) return []
        return [...datos.vencidas, ...datos.proximas_7_dias]
    }, [datos])

    const alertasFiltradas = useMemo(() => {
        const term = busqueda.trim().toLowerCase()
        return todasLasAlertas.filter((item) => {
            const coincideNivel = filtroNivel === 'TODAS' || item.nivel === filtroNivel
            const coincideTipo = filtroTipo === 'TODOS' || item.tipoAlerta === filtroTipo
            const coincideTexto =
                !term ||
                item.gatoNombre.toLowerCase().includes(term) ||
                item.codigoFelino.toLowerCase().includes(term) ||
                item.detalle.toLowerCase().includes(term) ||
                (item.adoptante?.nombre.toLowerCase().includes(term) ?? false)

            return coincideNivel && coincideTipo && coincideTexto
        })
    }, [todasLasAlertas, filtroNivel, filtroTipo, busqueda])

    function describirDias(item: AlertaSanitariaItem) {
        if (item.tipoAlerta === 'CASTRACION_PENDIENTE') {
            return 'Edad recomendada alcanzada · Requiere programación'
        }
        if (item.diasDiferencia < 0) {
            const dias = Math.abs(item.diasDiferencia)
            return `Vencida hace ${dias} ${dias === 1 ? 'día' : 'días'}`
        }
        if (item.diasDiferencia === 0) {
            return 'Vence hoy'
        }
        return `Vence en ${item.diasDiferencia} ${item.diasDiferencia === 1 ? 'día' : 'días'}`
    }

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
            {/* Encabezado */}
            <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="font-heading text-2xl font-bold tracking-tight text-marino sm:text-3xl">
                        Alertas Sanitarias Preventivas
                    </h1>
                    <p className="mt-1 text-sm text-marino/75">
                        Monitoreo automático de refuerzos de vacunas, desparasitaciones y esterilizaciones pendientes en sala y hogares adoptivos.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={cargarAlertas}
                    disabled={cargando}
                    className="inline-flex items-center gap-2 self-start rounded-xl border border-beige bg-white px-4 py-2.5 text-xs font-bold text-marino shadow-2xs transition hover:bg-crema disabled:opacity-60 cursor-pointer"
                >
                    <RefreshCw className={`h-4 w-4 ${cargando ? 'animate-spin' : ''}`} />
                    <span>Actualizar semáforo</span>
                </button>
            </header>

            {/* Tarjetas Resumen del Semáforo */}
            <section aria-label="Resumen de alertas" className="grid gap-4 sm:grid-cols-3">
                <button
                    type="button"
                    onClick={() => setFiltroNivel('TODAS')}
                    className={`flex items-center justify-between rounded-2xl bg-white p-5 text-left shadow-[0_10px_30px_rgba(23,38,65,0.05)] transition cursor-pointer ${filtroNivel === 'TODAS' ? 'ring-2 ring-marino' : 'ring-1 ring-beige/70 hover:bg-crema/40'
                        }`}
                >
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-marino/65">
                            Total pendientes
                        </p>
                        <p className="mt-1 font-heading text-3xl font-bold text-marino">
                            {datos?.resumen.totalPendientes ?? 0}
                        </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-celeste/35 text-marino">
                        <BellRing className="h-6 w-6" />
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => setFiltroNivel('vencida')}
                    className={`flex items-center justify-between rounded-2xl bg-white p-5 text-left shadow-[0_10px_30px_rgba(23,38,65,0.05)] transition cursor-pointer ${filtroNivel === 'vencida'
                            ? 'ring-2 ring-red-600'
                            : 'ring-1 ring-red-200/80 hover:bg-red-50/30'
                        }`}
                >
                    <div>
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700">
                            <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                            Vencidas (Rojo)
                        </p>
                        <p className="mt-1 font-heading text-3xl font-bold text-red-700">
                            {datos?.resumen.vencidas ?? 0}
                        </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                        <AlertTriangle className="h-6 w-6" />
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => setFiltroNivel('proximas_7_dias')}
                    className={`flex items-center justify-between rounded-2xl bg-white p-5 text-left shadow-[0_10px_30px_rgba(23,38,65,0.05)] transition cursor-pointer ${filtroNivel === 'proximas_7_dias'
                            ? 'ring-2 ring-amber-500'
                            : 'ring-1 ring-amber-200/90 hover:bg-amber-50/30'
                        }`}
                >
                    <div>
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                            Próximas 7 días (Amarillo)
                        </p>
                        <p className="mt-1 font-heading text-3xl font-bold text-amber-800">
                            {datos?.resumen.proximas7Dias ?? 0}
                        </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                        <Clock className="h-6 w-6" />
                    </div>
                </button>
            </section>

            {/* Barra de búsqueda y filtros por tipo */}
            <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-marino/45" />
                    <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por nombre del felino, código, detalle o adoptante..."
                        className="h-10 w-full rounded-xl border border-beige bg-white pr-4 pl-10 text-sm text-marino outline-none focus:border-marino focus:ring-2 focus:ring-celeste"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-crema p-1 ring-1 ring-beige/70">
                    {(
                        [
                            { id: 'TODOS', label: 'Todas las categorías' },
                            { id: 'VACUNA', label: 'Vacunas' },
                            { id: 'DESPARASITACION', label: 'Desparasitaciones' },
                            { id: 'CASTRACION_PENDIENTE', label: 'Castración' },
                        ] as const
                    ).map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFiltroTipo(opt.id)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${filtroTipo === opt.id
                                    ? 'bg-marino text-crema shadow-xs'
                                    : 'text-marino/75 hover:text-marino'
                                }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Nota informativa sobre resolución automática */}
            <div className="rounded-2xl bg-celeste/20 px-4 py-3 text-xs text-marino ring-1 ring-celeste/60">
                <strong>Resolución automática:</strong> Al registrar la aplicación del refuerzo inmunológico o el certificado de esterilización en el{' '}
                <Link to="/admin/clinica" className="font-bold underline">
                    Historial Clínico
                </Link>
                , la alerta desaparece automáticamente de esta bandeja de pendientes.
            </div>

            {/* Listado de Alertas */}
            {cargando ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-32 animate-pulse rounded-2xl bg-white/80 ring-1 ring-beige/60"
                        />
                    ))}
                </div>
            ) : error ? (
                <div role="alert" className="rounded-2xl bg-red-50 p-6 text-center ring-1 ring-red-200">
                    <p className="text-sm font-semibold text-red-700">{error}</p>
                </div>
            ) : alertasFiltradas.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-beige bg-white/70 p-12 text-center">
                    <CheckCircle2 className="h-12 w-12 text-green-600" />
                    <h2 className="mt-3 font-heading text-lg font-bold text-marino">
                        No hay alertas pendientes con este filtro
                    </h2>
                    <p className="mt-1 max-w-md text-sm text-marino/70">
                        Todos los controles preventivos filtrados se encuentran al día.
                    </p>
                </div>
            ) : (
                <div className="space-y-3.5">
                    {alertasFiltradas.map((alerta) => {
                        const esRoja = alerta.nivel === 'vencida'
                        const metaTipo = ETIQUETA_TIPO[alerta.tipoAlerta]
                        const IconTipo = metaTipo.icon

                        return (
                            <article
                                key={`${alerta.tipoAlerta}-${alerta.idReferencia}`}
                                className={`rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ${esRoja ? 'border-l-4 border-l-red-600 ring-red-200/80' : 'border-l-4 border-l-amber-500 ring-amber-200/90'
                                    }`}
                            >
                                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                    <div className="space-y-2">
                                        {/* Badges superiores */}
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${esRoja
                                                        ? 'bg-red-100 text-red-800 ring-1 ring-red-300'
                                                        : 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
                                                    }`}
                                            >
                                                {esRoja ? (
                                                    <AlertTriangle className="h-3.5 w-3.5" />
                                                ) : (
                                                    <Clock className="h-3.5 w-3.5" />
                                                )}
                                                {esRoja ? 'Vencida' : 'Próxima (7 días)'}
                                            </span>

                                            <span className="inline-flex items-center gap-1 rounded-full bg-crema px-2.5 py-0.5 text-xs font-bold text-marino ring-1 ring-beige">
                                                <IconTipo className="h-3.5 w-3.5 text-cafe" />
                                                {metaTipo.label}
                                            </span>

                                            <span className="rounded-full bg-celeste/35 px-2.5 py-0.5 text-[11px] font-bold text-marino">
                                                Estado felino: {alerta.estadoFelino}
                                            </span>
                                        </div>

                                        {/* Identificación del gato y detalle */}
                                        <div>
                                            <h2 className="font-heading text-lg font-bold text-marino">
                                                {alerta.gatoNombre}{' '}
                                                <span className="text-sm font-semibold text-cafe">
                                                    ({alerta.codigoFelino})
                                                </span>
                                            </h2>
                                            <p className="mt-0.5 text-sm text-marino/85">{alerta.detalle}</p>
                                        </div>

                                        {/* Fecha objetivo y contacto de adoptante si aplica */}
                                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-marino/75">
                                            <span className="inline-flex items-center gap-1.5 font-semibold">
                                                <Calendar className="h-3.5 w-3.5 text-cafe" />
                                                Fecha objetivo: <strong>{alerta.fechaObjetivo}</strong> ·{' '}
                                                <span className={esRoja ? 'font-bold text-red-700' : 'font-bold text-amber-800'}>
                                                    {describirDias(alerta)}
                                                </span>
                                            </span>

                                            {alerta.adoptante ? (
                                                <div className="flex flex-wrap items-center gap-3 rounded-xl bg-crema/70 px-3 py-1.5 ring-1 ring-beige/70">
                                                    <span className="inline-flex items-center gap-1 font-bold text-marino">
                                                        <User className="h-3.5 w-3.5 text-cafe" />
                                                        Adoptante: {alerta.adoptante.nombre}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Mail className="h-3.5 w-3.5 text-cafe" />
                                                        {alerta.adoptante.email}
                                                    </span>
                                                    {alerta.adoptante.telefono && (
                                                        <span className="inline-flex items-center gap-1 font-semibold text-marino">
                                                            <Phone className="h-3.5 w-3.5 text-cafe" />
                                                            {alerta.adoptante.telefono}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="rounded-xl bg-crema/60 px-2.5 py-1 font-medium text-marino/70 ring-1 ring-beige/60">
                                                    Felino bajo resguardo del refugio
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Acción rápida hacia Historial Clínico */}
                                    <div className="flex shrink-0 items-center justify-end">
                                        <Link
                                            to="/admin/clinica"
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-marino px-4 py-2.5 text-xs font-bold text-crema transition hover:bg-marino/90"
                                        >
                                            <span>Atender en Clínica</span>
                                            <ExternalLink className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
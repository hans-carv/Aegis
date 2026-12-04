import { useEffect, useState } from 'react'
import {
    AlertCircle, BarChart3, Calendar, Cat, CheckCircle2, ClipboardList,
    HeartHandshake, PieChart, RefreshCw, Users, XCircle
} from 'lucide-react'
import { obtenerAnalyticsKpis } from '../services/analyticsService'
import type {
    AnalyticsKpisResponse,
    PeriodoAnalytics,
} from '../types/analytics'

const CONFIG_ESTADOS_GATO: Record<
    string,
    { label: string; colorHex: string; dotClass: string }
> = {
    DISPONIBLE: { label: 'Disponible', colorHex: '#15803d', dotClass: 'bg-green-700' },
    ADOPTADO: { label: 'Adoptado', colorHex: '#172641', dotClass: 'bg-marino' },
    CUARENTENA: { label: 'Cuarentena', colorHex: '#b45309', dotClass: 'bg-amber-700' },
    ADOPCION: { label: 'En proceso', colorHex: '#0284c7', dotClass: 'bg-sky-600' },
}

export default function DashboardKpisPanel() {
    const [periodo, setPeriodo] = useState<PeriodoAnalytics>('mensual')
    const [fechaInicio, setFechaInicio] = useState('')
    const [fechaFin, setFechaFin] = useState('')

    const [datos, setDatos] = useState<AnalyticsKpisResponse | null>(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState<string | null>(null)

    function cargarKpis() {
        if (fechaInicio && fechaFin && fechaInicio > fechaFin) {
            setError('La fecha inicial no puede ser posterior a la fecha final.')
            return
        }

        setCargando(true)
        setError(null)
        obtenerAnalyticsKpis({
            periodo,
            ...(fechaInicio ? { fechaInicio } : {}),
            ...(fechaFin ? { fechaFin } : {}),
        })
            .then(setDatos)
            .catch((err) =>
                setError(
                    err instanceof Error
                        ? err.message
                        : 'No se pudieron cargar las métricas del tablero.'
                )
            )
            .finally(() => setCargando(false))
    }

    useEffect(() => {
        cargarKpis()
    }, [periodo, fechaInicio, fechaFin])

    // Cálculos para el gráfico de Dona SVG de población felina
    const entradasPoblacion = Object.entries(datos?.poblacionGatos.porEstado || {})
    const totalGatos = datos?.poblacionGatos.total || 0
    const radio = 54
    const circunferencia = 2 * Math.PI * radio

    let offsetAcumulado = 0
    const segmentosDona = entradasPoblacion.map(([estado, cantidad]) => {
        const porcentaje = totalGatos > 0 ? (cantidad / totalGatos) * 100 : 0
        const longitudArco = (porcentaje / 100) * circunferencia
        const segmento = {
            estado,
            cantidad,
            porcentaje,
            strokeDasharray: `${longitudArco} ${circunferencia}`,
            strokeDashoffset: -offsetAcumulado,
            meta: CONFIG_ESTADOS_GATO[estado] || {
                label: estado,
                colorHex: '#785a46',
                dotClass: 'bg-cafe',
            },
        }
        offsetAcumulado += longitudArco
        return segmento
    })

    return (
        <section aria-labelledby="titulo-tablero-gerencial" className="space-y-6">
            {/* Cabecera y Filtros de Periodo */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70 lg:flex-row lg:items-center">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-cafe">
                        Analítica Operativa e Impacto Social
                    </span>
                    <h2
                        id="titulo-tablero-gerencial"
                        className="font-heading text-xl font-bold text-marino sm:text-2xl"
                    >
                        Indicadores Clave de Gestión (KPIs)
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Selector rápido de periodo */}
                    <div className="flex items-center gap-1 rounded-xl bg-crema p-1 ring-1 ring-beige/70">
                        {(
                            [
                                { id: 'mensual', label: 'Mensual (30d)' },
                                { id: 'trimestral', label: 'Trimestral (90d)' },
                                { id: 'anual', label: 'Anual (365d)' },
                                { id: 'todo', label: 'Histórico' },
                            ] as const
                        ).map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                    setFechaInicio('')
                                    setFechaFin('')
                                    setPeriodo(opt.id)
                                }}
                                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${periodo === opt.id && !fechaInicio && !fechaFin
                                        ? 'bg-marino text-crema shadow-2xs'
                                        : 'text-marino/75 hover:text-marino'
                                    }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    {/* Rango personalizado opcional */}
                    <div className="flex items-center gap-1.5">
                        <input
                            type="date"
                            aria-label="Fecha inicial"
                            value={fechaInicio}
                            max={fechaFin || undefined}
                            onChange={(e) => setFechaInicio(e.target.value)}
                            className="h-9 rounded-xl border border-beige bg-crema/40 px-2.5 text-xs text-marino outline-none focus:border-marino focus:bg-white"
                        />
                        <span className="text-xs text-marino/50">a</span>
                        <input
                            type="date"
                            aria-label="Fecha final"
                            value={fechaFin}
                            min={fechaInicio || undefined}
                            onChange={(e) => setFechaFin(e.target.value)}
                            className="h-9 rounded-xl border border-beige bg-crema/40 px-2.5 text-xs text-marino outline-none focus:border-marino focus:bg-white"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={cargarKpis}
                        disabled={cargando}
                        title="Actualizar métricas"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-beige bg-white text-marino transition hover:bg-crema disabled:opacity-60 cursor-pointer"
                    >
                        <RefreshCw className={`h-4 w-4 ${cargando ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {error && (
                <div
                    role="alert"
                    className="flex items-center gap-2 rounded-2xl bg-red-50 p-4 text-xs font-semibold text-red-800 ring-1 ring-red-200"
                >
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                    <span>{error}</span>
                </div>
            )}

            {/* 4 Tarjetas KPI Principales */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <article className="rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-marino/65">
                            Población felina actual
                        </p>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-celeste/35 text-marino">
                            <Cat className="h-5 w-5" />
                        </div>
                    </div>
                    <p className="mt-2 font-heading text-3xl font-bold text-marino">
                        {cargando ? '—' : totalGatos}
                    </p>
                    <p className="mt-1 text-xs text-marino/70">
                        {datos?.poblacionGatos.porEstado.DISPONIBLE ?? 0} disponibles para adopción
                    </p>
                </article>

                <article className="rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-marino/65">
                            Adopciones exitosas
                        </p>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-800">
                            <HeartHandshake className="h-5 w-5" />
                        </div>
                    </div>
                    <p className="mt-2 font-heading text-3xl font-bold text-green-800">
                        {cargando ? '—' : datos?.adopciones.adopcionesExitosas ?? 0}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-green-700">
                        Conversión: {datos?.adopciones.tasaConversionPorcentaje ?? 0}% sobre solicitudes
                    </p>
                </article>

                <article className="rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-marino/65">
                            Postulaciones en periodo
                        </p>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-crema text-cafe ring-1 ring-beige">
                            <ClipboardList className="h-5 w-5" />
                        </div>
                    </div>
                    <p className="mt-2 font-heading text-3xl font-bold text-marino">
                        {cargando ? '—' : datos?.adopciones.totalPostulaciones ?? 0}
                    </p>
                    <p className="mt-1 text-xs text-marino/70">
                        En revisión: {datos?.adopciones.postulacionesPorEstado.EN_REVISION ?? 0}
                    </p>
                </article>

                <article className="rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-marino/65">
                            Ocupación promedio sala
                        </p>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                            <Users className="h-5 w-5" />
                        </div>
                    </div>
                    <p className="mt-2 font-heading text-3xl font-bold text-marino">
                        {cargando
                            ? '—'
                            : `${datos?.ocupacionSala.tasaOcupacionPromedioPorcentaje ?? 0}%`}
                    </p>
                    <p className="mt-1 text-xs text-marino/70">
                        {datos?.ocupacionSala.totalPersonas ?? 0} visitantes · Aforo sem.:{' '}
                        {datos?.ocupacionSala.aforoSemanalConfigurado ?? 0}
                    </p>
                </article>
            </div>

            {/* Gráficos Estadísticos (Dona de Población + Barras de Ocupación Semanal) */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Gráfico 1: Dona de Población Felina por Estado */}
                <article className="rounded-2xl bg-white p-6 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70">
                    <div className="mb-4 flex items-center justify-between border-b border-beige/60 pb-3">
                        <h3 className="flex items-center gap-2 font-heading text-base font-bold text-marino">
                            <PieChart className="h-4 w-4 text-cafe" />
                            Distribución de población felina
                        </h3>
                        <span className="text-xs font-semibold text-marino/60">Estado actual</span>
                    </div>

                    {cargando ? (
                        <div className="h-48 animate-pulse rounded-2xl bg-crema/70" />
                    ) : totalGatos === 0 ? (
                        <div className="flex h-48 items-center justify-center text-xs text-marino/60">
                            Sin felinos registrados en el inventario.
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-6 sm:flex-row">
                            {/* Dona SVG */}
                            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
                                <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                                    <circle
                                        cx="70"
                                        cy="70"
                                        r={radio}
                                        fill="transparent"
                                        stroke="#f5efe6"
                                        strokeWidth="20"
                                    />
                                    {segmentosDona.map((seg) => (
                                        <circle
                                            key={seg.estado}
                                            cx="70"
                                            cy="70"
                                            r={radio}
                                            fill="transparent"
                                            stroke={seg.meta.colorHex}
                                            strokeWidth="20"
                                            strokeDasharray={seg.strokeDasharray}
                                            strokeDashoffset={seg.strokeDashoffset}
                                        />
                                    ))}
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="font-heading text-2xl font-bold text-marino">
                                        {totalGatos}
                                    </span>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-marino/60">
                                        Felinos
                                    </span>
                                </div>
                            </div>

                            {/* Leyenda detallada */}
                            <div className="w-full flex-1 space-y-2.5">
                                {segmentosDona.map((seg) => (
                                    <div
                                        key={seg.estado}
                                        className="flex items-center justify-between rounded-xl bg-crema/50 px-3 py-2 text-xs ring-1 ring-beige/60"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className={`h-3 w-3 rounded-full ${seg.meta.dotClass}`} />
                                            <span className="font-bold text-marino">{seg.meta.label}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="font-bold text-marino">{seg.cantidad}</span>
                                            <span className="ml-1.5 text-marino/65">
                                                ({seg.porcentaje.toFixed(1)}%)
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </article>

                {/* Gráfico 2: Barras de Ocupación Semanal en Sala */}
                <article className="rounded-2xl bg-white p-6 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70">
                    <div className="mb-4 flex items-center justify-between border-b border-beige/60 pb-3">
                        <h3 className="flex items-center gap-2 font-heading text-base font-bold text-marino">
                            <BarChart3 className="h-4 w-4 text-cafe" />
                            Ocupación de visitas por semana
                        </h3>
                        <span className="text-xs font-semibold text-marino/60">
                            Aforo sem.: {datos?.ocupacionSala.aforoSemanalConfigurado ?? 0} pers.
                        </span>
                    </div>

                    {cargando ? (
                        <div className="h-48 animate-pulse rounded-2xl bg-crema/70" />
                    ) : !datos || datos.ocupacionSala.porSemana.length === 0 ? (
                        <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-beige bg-crema/40 text-xs text-marino/65">
                            Sin reservas confirmadas en el rango seleccionado.
                        </div>
                    ) : (
                        <div className="space-y-3.5">
                            {datos.ocupacionSala.porSemana.map((sem) => {
                                const anchoBarra = Math.min(100, Math.max(4, sem.porcentajeOcupacion))
                                return (
                                    <div key={sem.semana} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="inline-flex items-center gap-1.5 font-bold text-marino">
                                                <Calendar className="h-3.5 w-3.5 text-cafe" />
                                                Semana {sem.semana}
                                            </span>
                                            <span className="font-semibold text-marino/80">
                                                {sem.personas} pers. ({sem.reservas} reservas) ·{' '}
                                                <strong className="text-marino">{sem.porcentajeOcupacion}%</strong>
                                            </span>
                                        </div>

                                        <div className="h-3 w-full overflow-hidden rounded-full bg-crema ring-1 ring-beige/60">
                                            <div
                                                className="h-full rounded-full bg-marino transition-all duration-500"
                                                style={{ width: `${anchoBarra}%` }}
                                            />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </article>
            </div>

            {/* Sección 3: Motivos de Rechazo en Evaluaciones Domiciliarias */}
            <article className="rounded-2xl bg-white p-6 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70">
                <div className="mb-4 flex items-center justify-between border-b border-beige/60 pb-3">
                    <h3 className="flex items-center gap-2 font-heading text-base font-bold text-marino">
                        <XCircle className="h-4 w-4 text-red-600" />
                        Principales motivos de rechazo en visitas domiciliarias
                    </h3>
                    <span className="text-xs font-semibold text-marino/60">
                        Dictámenes rechazados en el periodo
                    </span>
                </div>

                {cargando ? (
                    <div className="h-28 animate-pulse rounded-2xl bg-crema/70" />
                ) : !datos || datos.motivosRechazo.length === 0 ? (
                    <div className="flex items-center gap-2 rounded-2xl bg-green-50/80 p-4 text-xs font-semibold text-green-800 ring-1 ring-green-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" />
                        <span>No se registran dictámenes rechazados en el periodo seleccionado.</span>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {(() => {
                            const maxMotivo = Math.max(...datos.motivosRechazo.map((m) => m.total), 1)
                            return datos.motivosRechazo.map((item, idx) => {
                                const ancho = Math.max(8, (item.total / maxMotivo) * 100)
                                return (
                                    <div key={`${item.motivo}-${idx}`} className="space-y-1">
                                        <div className="flex items-center justify-between gap-4 text-xs">
                                            <span className="font-medium text-marino">{item.motivo}</span>
                                            <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 font-bold text-red-800">
                                                {item.total} {item.total === 1 ? 'caso' : 'casos'}
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-red-50 ring-1 ring-red-200/60">
                                            <div
                                                className="h-full rounded-full bg-red-600/85 transition-all duration-500"
                                                style={{ width: `${ancho}%` }}
                                            />
                                        </div>
                                    </div>
                                )
                            })
                        })()}
                    </div>
                )}
            </article>
        </section>
    )
}
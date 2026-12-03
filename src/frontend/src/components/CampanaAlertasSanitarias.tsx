import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
    AlertTriangle, ArrowRight, Bell, Clock, Scissors, ShieldCheck, Syringe
} from 'lucide-react'
import { obtenerAlertasSanitarias } from '../services/alertasSanitariasService'
import type {
    AlertaSanitariaItem,
    AlertasSanitariasResponse,
    TipoAlertaSanitaria,
} from '../types/alertaSanitaria'

function obtenerIconoTipo(tipo: TipoAlertaSanitaria) {
    switch (tipo) {
        case 'VACUNA':
            return <Syringe className="h-3.5 w-3.5 shrink-0" />
        case 'DESPARASITACION':
            return <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        case 'CASTRACION_PENDIENTE':
            return <Scissors className="h-3.5 w-3.5 shrink-0" />
    }
}

export default function CampanaAlertasSanitarias() {
    const [abierto, setAbierto] = useState(false)
    const [datos, setDatos] = useState<AlertasSanitariasResponse | null>(null)
    const [cargando, setCargando] = useState(true)
    const contenedorRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        obtenerAlertasSanitarias()
            .then(setDatos)
            .catch(() => setDatos(null))
            .finally(() => setCargando(false))
    }, [])

    // Cerrar dropdown al hacer clic fuera o presionar Escape
    useEffect(() => {
        if (!abierto) return
        const handleClickOutside = (e: MouseEvent) => {
            if (contenedorRef.current && !contenedorRef.current.contains(e.target as Node)) {
                setAbierto(false)
            }
        }
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setAbierto(false)
        }
        document.addEventListener('mousedown', handleClickOutside)
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [abierto])

    const total = datos?.resumen.totalPendientes ?? 0
    const vencidasCount = datos?.resumen.vencidas ?? 0
    const proximasCount = datos?.resumen.proximas7Dias ?? 0

    const vistaRapida: AlertaSanitariaItem[] = [
        ...(datos?.vencidas ?? []),
        ...(datos?.proximas_7_dias ?? []),
    ].slice(0, 4)

    return (
        <div ref={contenedorRef} className="relative">
            <button
                type="button"
                onClick={() => setAbierto((prev) => !prev)}
                aria-expanded={abierto}
                aria-haspopup="true"
                aria-label="Alertas sanitarias preventivas"
                className="relative inline-flex items-center gap-2 rounded-xl border border-beige bg-white px-3 py-2 text-xs font-bold text-marino shadow-2xs transition hover:bg-crema cursor-pointer"
            >
                <Bell className="h-4 w-4 text-cafe" />
                <span className="hidden sm:inline">Alertas médicas</span>

                {!cargando && total > 0 && (
                    <span
                        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white ${vencidasCount > 0 ? 'bg-red-600' : 'bg-amber-500'
                            }`}
                    >
                        {total}
                    </span>
                )}
            </button>

            {abierto && (
                <div
                    role="region"
                    aria-label="Resumen de alertas sanitarias"
                    className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-beige sm:w-96"
                >
                    {/* Cabecera del dropdown */}
                    <div className="bg-marino px-4 py-3 text-crema">
                        <div className="flex items-center justify-between">
                            <p className="font-heading text-sm font-bold text-white">
                                Semáforo de Alertas Sanitarias
                            </p>
                            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold text-celeste">
                                {total} pendientes
                            </span>
                        </div>

                        {/* Indicadores Rojo / Amarillo */}
                        <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] font-bold">
                            <div className="flex items-center justify-between rounded-xl bg-red-500/20 px-2.5 py-1.5 text-red-100 ring-1 ring-red-400/30">
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-red-400" />
                                    Vencidas
                                </span>
                                <span>{vencidasCount}</span>
                            </div>

                            <div className="flex items-center justify-between rounded-xl bg-amber-500/20 px-2.5 py-1.5 text-amber-100 ring-1 ring-amber-400/30">
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-amber-300" />
                                    Próx. 7 días
                                </span>
                                <span>{proximasCount}</span>
                            </div>
                        </div>
                    </div>

                    {/* Lista rápida */}
                    <div className="max-h-72 divide-y divide-beige/50 overflow-y-auto">
                        {cargando ? (
                            <div className="p-4 text-center text-xs text-marino/60">
                                Consultando vencimientos...
                            </div>
                        ) : vistaRapida.length === 0 ? (
                            <div className="p-6 text-center text-xs text-marino/70">
                                No existen alertas sanitarias pendientes en este momento.
                            </div>
                        ) : (
                            vistaRapida.map((alerta) => {
                                const esRoja = alerta.nivel === 'vencida'
                                return (
                                    <div
                                        key={`${alerta.tipoAlerta}-${alerta.idReferencia}`}
                                        className="flex items-start gap-3 px-4 py-3 transition hover:bg-crema/50"
                                    >
                                        <span
                                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${esRoja
                                                    ? 'bg-red-100 text-red-700 ring-1 ring-red-200'
                                                    : 'bg-amber-100 text-amber-800 ring-1 ring-amber-200'
                                                }`}
                                        >
                                            {esRoja ? (
                                                <AlertTriangle className="h-3.5 w-3.5" />
                                            ) : (
                                                <Clock className="h-3.5 w-3.5" />
                                            )}
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="truncate text-xs font-bold text-marino">
                                                    {alerta.gatoNombre}{' '}
                                                    <span className="font-normal text-cafe">({alerta.codigoFelino})</span>
                                                </p>
                                                <span
                                                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${esRoja
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-amber-100 text-amber-900'
                                                        }`}
                                                >
                                                    {esRoja ? 'Vencida' : 'Próx. 7d'}
                                                </span>
                                            </div>

                                            <p className="mt-0.5 line-clamp-2 text-[11px] text-marino/75">
                                                {alerta.detalle}
                                            </p>

                                            <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-marino/60">
                                                {obtenerIconoTipo(alerta.tipoAlerta)}
                                                <span>Fecha objetivo: {alerta.fechaObjetivo}</span>
                                            </p>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>

                    {/* Enlace a bandeja completa */}
                    <div className="border-t border-beige/60 bg-crema/60 p-2.5">
                        <Link
                            to="/admin/alertas-sanitarias"
                            onClick={() => setAbierto(false)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-marino px-3 py-2 text-xs font-bold text-crema transition hover:bg-marino/90"
                        >
                            <span>Abrir bandeja completa de alertas</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )
}
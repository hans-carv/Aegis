import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
    Calendar, CalendarPlus, CheckCircle2, Clock, FileCheck2, Ban,
    Heart, LogOut, Mail, MapPin, Phone, ShieldCheck, Users, HeartPulse
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import ModalCancelarPostulacion from '../../components/ModalCancelarPostulacion'
import SubsanacionAdecuacionesBox from '../../components/SubsanacionAdecuacionesBox'
import CarnetMedicoPreview from '../../components/CarnetMedicoPreview'
import BitacoraSeguimientoModal from '../../components/BitacoraSeguimientoModal'
import { listarMisAdopcionesFormales, obtenerResumenCarnetMedico } from '../../services/carnetMedicoService'
import type { AdopcionConCarnetResumen, CarnetMedicoResumenDto } from '../../types/carnetMedico'
import { listarMisReservas } from '../../services/reservasService'
import { listarMisPostulaciones, cancelarPostulacion } from '../../services/postulacionesService'
import type { EstadoReserva, ReservaUsuario } from '../../types/reserva'
import type { EstadoPostulacion, PostulacionRegistrada } from '../../types/postulacion'

type TabActiva = 'reservas' | 'postulaciones' | 'adopciones'

const ESTILO_ESTADO_RESERVA: Record<EstadoReserva, { etiqueta: string; clases: string }> = {
    CONFIRMADA: {
        etiqueta: 'Confirmada',
        clases: 'bg-green-100 text-green-800 ring-green-300',
    },
    COMPLETADA: {
        etiqueta: 'Completada',
        clases: 'bg-celeste/40 text-marino ring-celeste',
    },
    CANCELADA: {
        etiqueta: 'Cancelada',
        clases: 'bg-red-100 text-red-800 ring-red-200',
    },
    NO_ASISTIO: {
        etiqueta: 'No asistió',
        clases: 'bg-amber-100 text-cafe ring-beige',
    },
}

const ESTILO_ESTADO_POSTULACION: Record<EstadoPostulacion, { etiqueta: string; clases: string }> = {
    PENDIENTE_REVISION: {
        etiqueta: 'Pendiente de revisión',
        clases: 'bg-amber-100 text-cafe ring-beige',
    },
    EN_REVISION: {
        etiqueta: 'Pendiente de revisión',
        clases: 'bg-amber-100 text-cafe ring-beige',
    },
    APROBADA: {
        etiqueta: 'Aprobada',
        clases: 'bg-green-100 text-green-800 ring-green-300',
    },
    APROBADA_FINALIZADA: {
        etiqueta: 'Adopción aprobada y finalizada',
        clases: 'bg-emerald-100 text-emerald-800 ring-emerald-300',
    },
    RECHAZADA: {
        etiqueta: 'Rechazada',
        clases: 'bg-red-100 text-red-800 ring-red-200',
    },
    FINALIZADA: {
        etiqueta: 'Finalizada (Contrato firmado)',
        clases: 'bg-celeste/45 text-marino ring-celeste',
    },
    CANCELADA: {
        etiqueta: 'Cancelada',
        clases: 'bg-red-100 text-red-800 ring-red-200',
    },
    VISITA_PROGRAMADA: {
        etiqueta: 'Visita domiciliaria programada',
        clases: 'bg-celeste/45 text-marino ring-celeste',
    },
    PENDIENTE_ADECUACIONES: {
        etiqueta: 'Pendiente de adecuaciones',
        clases: 'bg-amber-100 text-cafe ring-beige',
    },
}

function formatearFecha(fechaISO?: string) {
    if (!fechaISO) return '—'
    try {
        const parte = fechaISO.includes('T') ? fechaISO.split('T')[0] : fechaISO
        const [y, m, d] = parte.split('-').map(Number)
        if (!y || !m || !d) return fechaISO
        return new Date(y, m - 1, d).toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
    } catch {
        return fechaISO
    }
}

export default function MiPerfil() {
    const { usuario, logout } = useAuth()
    const navigate = useNavigate()

    const [tabActiva, setTabActiva] = useState<TabActiva>('reservas')
    const [reservas, setReservas] = useState<ReservaUsuario[]>([])
    const [cargandoReservas, setCargandoReservas] = useState(true)

    const [postulaciones, setPostulaciones] = useState<PostulacionRegistrada[]>([])
    const [cargandoPostulaciones, setCargandoPostulaciones] = useState(true)

    const [postulacionACancelar, setPostulacionACancelar] = useState<PostulacionRegistrada | null>(null)
    const [mensajePostulacion, setMensajePostulacion] = useState<string | null>(null)

    const [adopcionesFormales, setAdopcionesFormales] = useState<AdopcionConCarnetResumen[]>([])
    const [cargandoAdopciones, setCargandoAdopciones] = useState(true)
    const [carnetSeleccionado, setCarnetSeleccionado] = useState<CarnetMedicoResumenDto | null>(null)
    const [cargandoCarnet, setCargandoCarnet] = useState(false)

    const [adopcionParaSeguimiento, setAdopcionParaSeguimiento] = useState<AdopcionConCarnetResumen | null>(null)

    async function abrirCarnetSanitario(adopcion: AdopcionConCarnetResumen) {
        setCargandoCarnet(true)
        try {
            const resumen = await obtenerResumenCarnetMedico(adopcion.adopcionId, {
                felinoNombre: adopcion.felinoNombre,
                codigoFelino: adopcion.codigoFelino,
                adoptanteNombre: adopcion.adoptanteNombre,
                fechaAdopcion: adopcion.fechaAdopcion,
            })
            setCarnetSeleccionado(resumen)
        } finally {
            setCargandoCarnet(false)
        }
    }

    async function confirmarCancelacionUsuario(motivoBaja: string) {
        if (!postulacionACancelar) return

        const datosCancelacion = await cancelarPostulacion(
            postulacionACancelar.id,
            { motivo_baja: motivoBaja },
            { rol: 'USUARIO', emailUsuario: usuario?.email }
        )

        const actualizada: PostulacionRegistrada = {
            ...postulacionACancelar,
            ...datosCancelacion,
            estado: 'CANCELADA',
            motivo_baja: datosCancelacion.motivo_baja || motivoBaja,
            cancelada_por: 'POSTULANTE',
            fecha_baja: datosCancelacion.fecha_baja || new Date().toISOString().split('T')[0],
        }

        setPostulaciones((prev) =>
            prev.map((p) => (p.id === actualizada.id ? actualizada : p))
        )
        setPostulacionACancelar(null)
        const nombreGato = (actualizada as any).felinoNombre || (postulacionACancelar as any).felinoNombre || 'el felino'
        setMensajePostulacion(
            `Tu solicitud para ${nombreGato} fue cancelada. El felino volvió a estar disponible en el catálogo.`
        )
    }

    useEffect(() => {
        listarMisReservas()
            .then(setReservas)
            .finally(() => setCargandoReservas(false))

        listarMisPostulaciones(usuario?.email)
            .then(setPostulaciones)
            .finally(() => setCargandoPostulaciones(false))

        listarMisAdopcionesFormales(usuario?.email)
            .then(setAdopcionesFormales)
            .finally(() => setCargandoAdopciones(false))
    }, [usuario?.email])

    function manejarCerrarSesion() {
        logout()
        navigate('/')
    }

    const inicialUsuario = usuario?.nombre?.charAt(0).toUpperCase() || 'U'

    return (
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:px-8 space-y-8">
            {/* Cabecera de Perfil del Usuario */}
            <section
                aria-labelledby="perfil-usuario-titulo"
                className="flex flex-col justify-between gap-6 rounded-3xl bg-white p-6 shadow-[0_12px_35px_rgba(23,38,65,0.06)] ring-1 ring-beige/70 sm:flex-row sm:items-center sm:p-8"
            >
                <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-marino font-heading text-3xl font-bold text-crema shadow-md ring-4 ring-celeste/50">
                        {inicialUsuario}
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                            <h1 id="perfil-usuario-titulo" className="font-heading text-2xl font-bold text-marino">
                                {usuario?.nombre || 'Visitante'}
                            </h1>
                            <span className="inline-flex items-center gap-1 rounded-full bg-celeste/35 px-2.5 py-0.5 text-xs font-semibold text-marino">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                {usuario?.rol === 'ADMIN' ? 'Administración' : 'Cuenta verificada'}
                            </span>
                        </div>

                        <p className="inline-flex items-center gap-1.5 text-sm text-marino/70">
                            <Mail className="h-4 w-4 text-cafe" />
                            {usuario?.email || 'correo@ejemplo.com'}
                        </p>
                    </div>
                </div>

                <div className="flex justify-center sm:justify-end">
                    <button
                        type="button"
                        onClick={manejarCerrarSesion}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 cursor-pointer"
                    >
                        <LogOut className="h-4 w-4" />
                        <span>Cerrar sesión</span>
                    </button>
                </div>
            </section>

            {/* Navegación por Pestañas (Tabs de Actividades) */}
            <section className="space-y-6">
                <div
                    role="tablist"
                    aria-label="Actividades del usuario"
                    className="flex gap-2 border-b border-beige/70 pb-px overflow-x-auto"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tabActiva === 'reservas'}
                        onClick={() => setTabActiva('reservas')}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition cursor-pointer ${tabActiva === 'reservas'
                                ? 'border-marino text-marino'
                                : 'border-transparent text-marino/60 hover:text-marino'
                            }`}
                    >
                        <Calendar className="h-4 w-4" />
                        <span>Mis reservas</span>
                        <span className="rounded-full bg-crema px-2 py-0.5 text-xs font-bold text-cafe ring-1 ring-beige">
                            {reservas.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={tabActiva === 'postulaciones'}
                        onClick={() => setTabActiva('postulaciones')}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition cursor-pointer ${tabActiva === 'postulaciones'
                                ? 'border-marino text-marino'
                                : 'border-transparent text-marino/60 hover:text-marino'
                            }`}
                    >
                        <Heart className="h-4 w-4" />
                        <span>Mis postulaciones</span>
                        <span className="rounded-full bg-crema px-2 py-0.5 text-xs font-bold text-cafe ring-1 ring-beige">
                            {postulaciones.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={tabActiva === 'adopciones'}
                        onClick={() => setTabActiva('adopciones')}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition cursor-pointer ${tabActiva === 'adopciones'
                            ? 'border-marino text-marino'
                            : 'border-transparent text-marino/60 hover:text-marino'
                        }`}
                    >
                        <FileCheck2 className="h-4 w-4" />
                        <span>Mis adopciones</span>
                        <span className="rounded-full bg-crema px-2 py-0.5 text-xs font-bold text-cafe ring-1 ring-beige">
                            {adopcionesFormales.length}
                        </span>
                    </button>
                </div>

                {/* Contenido Tab 1: Mis Reservas */}
                {tabActiva === 'reservas' && (
                    <div role="tabpanel" className="space-y-5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="font-heading text-xl font-bold text-marino">
                                    Visitas a la sala de gatos
                                </h2>
                                <p className="text-sm text-marino/70">
                                    Historial y estado de tus turnos agendados en Teo.
                                </p>
                            </div>

                            <Link
                                to="/visita"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-marino px-4 py-2.5 text-sm font-semibold text-crema transition hover:bg-marino/90"
                            >
                                <CalendarPlus className="h-4 w-4" />
                                <span>Agendar visita</span>
                            </Link>
                        </div>

                        {cargandoReservas ? (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[1, 2].map((n) => (
                                    <div
                                        key={n}
                                        className="h-28 animate-pulse rounded-2xl bg-white/80 ring-1 ring-beige/60"
                                    />
                                ))}
                            </div>
                        ) : reservas.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-beige bg-white p-12 text-center">
                                <Calendar className="h-12 w-12 text-beige" />
                                <h3 className="mt-4 font-heading text-lg font-bold text-marino">
                                    Aún no tienes reservas registradas
                                </h3>
                                <p className="mt-1 max-w-md text-sm text-marino/70">
                                    Reserva un turno para interactuar con nuestros gatitos rescatados.
                                </p>
                                <Link
                                    to="/visita"
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-marino px-5 py-2.5 text-sm font-semibold text-crema hover:bg-marino/90"
                                >
                                    Ver horarios disponibles
                                </Link>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {reservas.map((reserva) => {
                                    const badge =
                                        ESTILO_ESTADO_RESERVA[reserva.estado] || ESTILO_ESTADO_RESERVA.CONFIRMADA

                                    return (
                                        <article
                                            key={reserva.id}
                                            className="flex flex-col justify-between rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ring-beige/70"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-center gap-2 text-marino">
                                                        <Calendar className="h-4 w-4 shrink-0 text-cafe" />
                                                        <h3 className="font-heading text-base font-bold capitalize">
                                                            {formatearFecha(reserva.fechaReserva)}
                                                        </h3>
                                                    </div>

                                                    <span
                                                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${badge.clases}`}
                                                    >
                                                        {badge.etiqueta}
                                                    </span>
                                                </div>

                                                <div className="mt-4 flex flex-wrap gap-4 text-sm text-marino/80">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Clock className="h-4 w-4 text-marino/60" />
                                                        {reserva.horaInicio} – {reserva.horaFin}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Users className="h-4 w-4 text-marino/60" />
                                                        {reserva.cantidadPersonas}{' '}
                                                        {reserva.cantidadPersonas === 1 ? 'persona' : 'personas'}
                                                    </span>
                                                </div>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Contenido Tab 2: Mis Postulaciones */}
                {tabActiva === 'postulaciones' && (
                    <div role="tabpanel" className="space-y-5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="font-heading text-xl font-bold text-marino">
                                    Solicitudes de adopción
                                </h2>
                                <p className="text-sm text-marino/70">
                                    Seguimiento de tus postulaciones enviadas y estado de verificación.
                                </p>
                            </div>

                            <Link
                                to="/catalogo"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-marino px-4 py-2.5 text-sm font-semibold text-crema transition hover:bg-marino/90"
                            >
                                <Heart className="h-4 w-4" />
                                <span>Explorar catálogo</span>
                            </Link>
                        </div>

                        {mensajePostulacion && (
                            <div
                                role="alert"
                                className="flex items-center justify-between gap-3 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-900 ring-1 ring-green-600/30"
                            >
                                <div className="flex items-center gap-2.5">
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" />
                                <span>{mensajePostulacion}</span>
                                </div>
                                <button
                                type="button"
                                onClick={() => setMensajePostulacion(null)}
                                className="text-xs font-bold underline cursor-pointer"
                                >
                                Cerrar
                                </button>
                            </div>
                        )}

                        {cargandoPostulaciones ? (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[1, 2].map((n) => (
                                    <div
                                        key={n}
                                        className="h-36 animate-pulse rounded-2xl bg-white/80 ring-1 ring-beige/60"
                                    />
                                ))}
                            </div>
                        ) : postulaciones.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-beige bg-white p-12 text-center">
                                <Heart className="h-12 w-12 text-beige" />
                                <h3 className="mt-4 font-heading text-lg font-bold text-marino">
                                    Aún no tienes solicitudes de adopción
                                </h3>
                                <p className="mt-1 max-w-md text-sm text-marino/70">
                                    Cuando te postules para adoptar a uno de nuestros gatitos, podrás hacer seguimiento de tu proceso aquí.
                                </p>
                                <Link
                                    to="/catalogo"
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-marino px-5 py-2.5 text-sm font-semibold text-crema hover:bg-marino/90"
                                >
                                    Conocer gatitos en adopción
                                </Link>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {postulaciones.map((postulacion) => {
                                    const badge =
                                        ESTILO_ESTADO_POSTULACION[postulacion.estado] ||
                                        ESTILO_ESTADO_POSTULACION.PENDIENTE_REVISION

                                    const puedeCancelar =
                                        postulacion.estado === 'PENDIENTE_REVISION' ||
                                        postulacion.estado === 'EN_REVISION' ||
                                        postulacion.estado === 'APROBADA'

                                    const nombreFelinoMostrar =
                                        (postulacion as any).felinoNombre ||
                                        (postulacion as any).gatoNombre ||
                                        postulacion.gatoId ||
                                        'Felino'

                                    return (
                                        <article
                                            key={postulacion.id}
                                            className={`flex flex-col justify-between rounded-2xl p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ${
                                                postulacion.estado === 'CANCELADA' || postulacion.estado === 'RECHAZADA'
                                                    ? 'bg-white/70 ring-red-200/80'
                                                    : 'bg-white ring-beige/70'
                                            }`}                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <span className="text-[11px] font-bold uppercase tracking-wider text-cafe">
                                                            Felino seleccionado
                                                        </span>
                                                        <h3 className="font-heading text-lg font-bold text-marino">
                                                            {nombreFelinoMostrar}
                                                        </h3>
                                                    </div>

                                                    <span
                                                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${badge.clases}`}
                                                    >
                                                        {badge.etiqueta}
                                                    </span>
                                                </div>

                                                <div className="mt-4 space-y-2 text-xs text-marino/80">
                                                    <p className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4 shrink-0 text-marino/60" />
                                                        <span>
                                                            Enviada el <strong className="capitalize">{formatearFecha(postulacion.fechaPostulacion)}</strong>
                                                        </span>
                                                    </p>
                                                    <p className="flex items-center gap-2">
                                                        <Phone className="h-4 w-4 shrink-0 text-marino/60" />
                                                        <span>{postulacion.telefonoContacto}</span>
                                                    </p>
                                                    <p className="flex items-center gap-2">
                                                        <MapPin className="h-4 w-4 shrink-0 text-marino/60" />
                                                        <span className="truncate">{postulacion.direccionDomicilio}</span>
                                                    </p>
                                                </div>
                                                {postulacion.estado === 'PENDIENTE_ADECUACIONES' && (
                                                    <SubsanacionAdecuacionesBox postulacionId={postulacion.id} />
                                                )}
                                                {postulacion.estado === 'CANCELADA' && postulacion.motivo_baja && (
                                                    <div className="mt-3 rounded-xl bg-red-50/80 p-3 text-xs text-red-900 ring-1 ring-red-200/80">
                                                        <p className="font-bold">
                                                            Motivo de baja ({postulacion.cancelada_por === 'ADMIN' ? 'Administración' : 'Postulante'}):
                                                        </p>
                                                        <p className="mt-0.5">{postulacion.motivo_baja}</p>
                                                        {postulacion.fecha_baja && (
                                                        <p className="mt-1 text-[11px] text-red-700/80">
                                                            Fecha de baja: {postulacion.fecha_baja}
                                                        </p>
                                                        )}
                                                    </div>
                                                )}
                                                {postulacion.estado === 'RECHAZADA' && (
                                                    <div className="mt-3 rounded-xl bg-red-50/80 p-3 text-xs text-red-900 ring-1 ring-red-200/80">
                                                        <p className="font-bold">
                                                            Motivo de rechazo (Administración):
                                                        </p>
                                                        <p className="mt-0.5">
                                                            {postulacion.observaciones_dictamen ||
                                                                'La solicitud no cumplió con los criterios de evaluación domiciliaria.'}
                                                        </p>
                                                        {postulacion.fecha_dictamen && (
                                                            <p className="mt-1 text-[11px] text-red-700/80">
                                                                Fecha de dictamen: {postulacion.fecha_dictamen}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-4 flex items-center justify-between border-t border-beige/40 pt-3 text-xs">
                                                {postulacion.documentacion_completa ? (
                                                    <span className="inline-flex items-center gap-1.5 font-semibold text-green-700">
                                                        <CheckCircle2 className="h-4 w-4" />
                                                        Documentación completa (3/3)
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 font-semibold text-cafe">
                                                        <FileCheck2 className="h-4 w-4" />
                                                        Documentación pendiente
                                                    </span>
                                                )}
                                                {puedeCancelar && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setPostulacionACancelar(postulacion)}
                                                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold text-red-700 transition hover:bg-red-50 cursor-pointer"
                                                    >
                                                        <Ban className="h-3.5 w-3.5" />
                                                        <span>Cancelar solicitud</span>
                                                    </button>
                                                )}
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        )}
                        {/* Modal de Confirmación de Cancelación */}
                        <ModalCancelarPostulacion
                            abierto={Boolean(postulacionACancelar)}
                            onCerrar={() => setPostulacionACancelar(null)}
                            onConfirmar={confirmarCancelacionUsuario}
                            identificadorFelino={postulacionACancelar?.gatoId || ''}
                        />
                    </div>
                )}
                {/* Contenido Tab 3: Mis Adopciones */}
                {tabActiva === 'adopciones' && (
                    <div role="tabpanel" className="space-y-5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="font-heading text-xl font-bold text-marino">
                                    Adopciones formalizadas
                                </h2>
                                <p className="text-sm text-marino/70">
                                    Consulta el carnet sanitario resumido de tus felinos adoptados y descárgalo en PDF.
                                </p>
                            </div>
                        </div>

                        {cargandoAdopciones ? (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[1, 2].map((n) => (
                                    <div
                                        key={n}
                                        className="h-36 animate-pulse rounded-2xl bg-white/80 ring-1 ring-beige/60"
                                    />
                                ))}
                            </div>
                        ) : adopcionesFormales.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-beige bg-white p-12 text-center">
                                <FileCheck2 className="h-12 w-12 text-beige" />
                                <h3 className="mt-4 font-heading text-lg font-bold text-marino">
                                    Aún no tienes adopciones formalizadas
                                </h3>
                                <p className="mt-1 max-w-md text-sm text-marino/70">
                                    Cuando tu solicitud sea aprobada y formalizada tras la visita domiciliaria, podrás descargar aquí el carnet médico de tu felino.
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {adopcionesFormales.map((adopcion) => {
                                    const esActivo = carnetSeleccionado?.adopcionId === adopcion.adopcionId

                                    return (
                                        <article
                                            key={adopcion.adopcionId}
                                            className={`flex flex-col justify-between rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(23,38,65,0.05)] ring-1 ${
                                                esActivo ? 'ring-2 ring-marino' : 'ring-beige/70'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <span className="text-[11px] font-bold uppercase tracking-wider text-cafe">
                                                            {adopcion.codigoFelino}
                                                        </span>
                                                        <h3 className="font-heading text-lg font-bold text-marino">
                                                            {adopcion.felinoNombre}
                                                        </h3>
                                                    </div>

                                                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-300">
                                                        Adoptado
                                                    </span>
                                                </div>

                                                <div className="mt-4 space-y-2 text-xs text-marino/80">
                                                    <p className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4 shrink-0 text-marino/60" />
                                                        <span>
                                                            Formalizada el{' '}
                                                            <strong className="capitalize">
                                                                {formatearFecha(adopcion.fechaAdopcion)}
                                                            </strong>
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-beige/40 pt-3 text-xs">
                                                <button
                                                    type="button"
                                                    onClick={() => setAdopcionParaSeguimiento(adopcion)}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-crema px-3.5 py-2 font-semibold text-marino ring-1 ring-beige transition hover:bg-celeste/30 cursor-pointer"
                                                >
                                                    <HeartPulse className="h-3.5 w-3.5 text-cafe" />
                                                    <span>Seguimiento</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirCarnetSanitario(adopcion)}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-marino px-3.5 py-2 font-semibold text-crema transition hover:bg-marino/90 cursor-pointer"
                                                >
                                                    <FileCheck2 className="h-3.5 w-3.5" />
                                                    <span>Ver carnet sanitario</span>
                                                </button>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        )}

                        {/* Vista previa del Carnet Médico seleccionado */}
                        {(carnetSeleccionado || cargandoCarnet) && (
                            <div className="pt-2">
                                {carnetSeleccionado && (
                                    <CarnetMedicoPreview
                                        carnet={carnetSeleccionado}
                                        cargando={cargandoCarnet}
                                        onClose={() => setCarnetSeleccionado(null)}
                                    />
                                )}
                            </div>
                        )}
                    </div>
                )}
                {/* Modal de Bitácora de Seguimiento Post-Adopción */}
                {adopcionParaSeguimiento && (
                    <BitacoraSeguimientoModal
                        abierto={Boolean(adopcionParaSeguimiento)}
                        onCerrar={() => setAdopcionParaSeguimiento(null)}
                        adopcionId={adopcionParaSeguimiento.adopcionId}
                        felinoNombre={adopcionParaSeguimiento.felinoNombre}
                        codigoFelino={adopcionParaSeguimiento.codigoFelino}
                        adoptanteNombre={adopcionParaSeguimiento.adoptanteNombre}
                        rolVista="ADOPTANTE"
                        nombreUsuarioActual={usuario?.nombre}
                    />
                )}
            </section>
        </div>
    )
}
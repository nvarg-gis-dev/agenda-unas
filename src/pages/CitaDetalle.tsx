import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { useLookup } from '../lib/hooks'
import { capital, dinero, duracion, f, hora, telefonoBonito } from '../lib/format'
import { finDe } from '../lib/agenda'
import { linkClienta, llenar } from '../lib/whatsapp'
import { Avatar, Encabezado, EstadoChip, Vacio } from '../components/ui'
import Icono, { IconoWhatsApp } from '../components/Icono'

export default function CitaDetalle() {
  const { id } = useParams()
  const cita = useStore((s) => s.citas.find((c) => c.id === id))
  const ajustes = useStore((s) => s.ajustes)
  const setEstado = useStore((s) => s.setEstado)
  const updateCita = useStore((s) => s.updateCita)
  const L = useLookup()
  if (!cita) return <Vacio>Esta cita no existe.</Vacio>
  const cl = L.clienta(cita.clientaId)!
  const st = L.staff(cita.staffId)
  const ini = new Date(cita.inicio)
  const pasada = finDe(cita) < new Date()
  const servicio = L.nombresServicios(cita.servicioIds)
  const vars = {
    nombre: cl.nombre.split(' ')[0],
    negocio: ajustes.negocio,
    yappy: ajustes.yappy,
    fecha: f(ini, "EEEE d 'de' MMMM"),
    hora: hora(ini),
    servicio,
    abono: dinero(cita.abono),
  }
  const msj = cita.abonoPagado ? llenar(ajustes.plantillas.confirmacion, vars) : llenar(ajustes.plantillas.abono, vars)

  return (
    <div>
      <Encabezado titulo="Cita" atras accion={<EstadoChip estado={cita.estado} />} />

      <Link to={`/app/clientas/${cl.id}`} className="tarjeta mb-3 flex items-center gap-3 p-4">
        <Avatar nombre={cl.nombre} />
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{cl.nombre}</div>
          <div className="text-sm text-stone-500">{cl.demo ? 'Clienta de ejemplo' : telefonoBonito(cl.telefono)}</div>
        </div>
        <Icono n="derecha" className="size-4 text-stone-400" />
      </Link>

      {cl.alergias && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800 ring-1 ring-rose-200">⚠ {cl.alergias}</div>}

      <div className="tarjeta mb-3 divide-y divide-stone-100 text-sm">
        <Fila k="Fecha" v={capital(f(ini, "EEEE d 'de' MMMM"))} />
        <Fila k="Hora" v={`${hora(ini)} – ${hora(finDe(cita))} (${duracion(cita.duracionMin)})`} />
        <Fila k="Servicio" v={servicio} />
        {ajustes.modo === 'salon' && st && <Fila k="Manicurista" v={st.nombre} />}
        <Fila k="Total" v={dinero(cita.total)} />
        {cita.abono > 0 && (
          <Fila
            k="Abono"
            v={
              <span className={cita.abonoPagado ? 'text-emerald-700' : 'text-amber-700'}>
                {dinero(cita.abono)} · {cita.abonoPagado ? 'pagado ✓' : 'pendiente'}
              </span>
            }
          />
        )}
        {cita.abono > 0 && <Fila k="Resta por cobrar" v={dinero(cita.total - (cita.abonoPagado ? cita.abono : 0))} />}
        <Fila k="Cómo reservó" v={cita.origen === 'link' ? 'Por el link de reservas' : 'Agendada por ti'} />
        {cita.notas && <Fila k="Notas" v={cita.notas} />}
      </div>

      {cita.estado === 'por_verificar' && (
        <div className="tarjeta mb-3 p-4">
          <div className="mb-2 text-sm font-semibold">🧾 Comprobante de Yappy</div>
          {cita.comprobante ? (
            <img src={cita.comprobante} alt="Comprobante" className="mb-3 max-h-72 rounded-xl ring-1 ring-stone-200" />
          ) : (
            <p className="mb-3 text-sm text-stone-500">La clienta dice que ya pagó {dinero(cita.abono)}. Revisa tu Yappy.</p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button className="boton-primario" onClick={() => setEstado(cita.id, 'confirmada')}>
              <Icono n="check" className="size-4" /> Sí lo recibí
            </button>
            <button className="boton-secundario" onClick={() => updateCita(cita.id, { estado: 'pendiente_abono', comprobante: undefined })}>
              No lo veo
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <a href={linkClienta(cl, msj)} target="_blank" rel="noreferrer" className="boton-wa w-full py-3">
          <IconoWhatsApp /> {cita.abonoPagado ? 'Enviar recordatorio' : 'Pedir abono'} por WhatsApp
        </a>
        {cita.estado === 'pendiente_abono' && (
          <button className="boton-secundario w-full" onClick={() => setEstado(cita.id, 'confirmada')}>
            💵 Marcar abono recibido
          </button>
        )}
        {(cita.estado === 'confirmada' || cita.estado === 'pendiente_abono' || cita.estado === 'por_verificar') && (
          <div className="grid grid-cols-2 gap-2">
            <button className="boton-primario" onClick={() => setEstado(cita.id, 'completada')}>
              <Icono n="check" className="size-4" /> Completada
            </button>
            <button className="boton-secundario text-rose-700" onClick={() => setEstado(cita.id, pasada ? 'no_llego' : 'cancelada')}>
              {pasada ? 'No llegó' : 'Cancelar'}
            </button>
          </div>
        )}
        {(cita.estado === 'completada' || cita.estado === 'no_llego' || cita.estado === 'cancelada') && (
          <Link to={`/app/nueva?c=${cl.id}`} className="boton-secundario w-full">
            Agendar otra cita a {cl.nombre.split(' ')[0]}
          </Link>
        )}
      </div>
      {cita.estado === 'no_llego' && cita.abonoPagado && (
        <p className="mt-3 text-center text-xs text-stone-500">El abono de {dinero(cita.abono)} cubrió parte del tiempo perdido 💪</p>
      )}
    </div>
  )
}

function Fila({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-2.5">
      <span className="text-stone-500">{k}</span>
      <span className="text-right font-medium">{v}</span>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useCitasVisibles, useStore } from '../store/useStore'
import { useAvisos, useLookup } from '../lib/hooks'
import { TIPOS, type TipoAviso } from '../lib/avisos'
import { dinero, f, hora } from '../lib/format'
import { Encabezado, Vacio } from '../components/ui'
import Icono, { IconoWhatsApp } from '../components/Icono'

export default function Recordatorios() {
  const { todos, hechos, hoy } = useAvisos()
  const marcar = useStore((s) => s.marcarAviso)
  const setEstado = useStore((s) => s.setEstado)
  const citas = useCitasVisibles()
  const L = useLookup()
  const porVerificar = citas
    .filter((c) => c.estado === 'por_verificar' && new Date(c.inicio) > new Date())
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
  const pendientes = todos.filter((a) => hechos[a.id] !== hoy).length

  const grupos = (Object.keys(TIPOS) as TipoAviso[]).map((t) => ({ t, items: todos.filter((a) => a.tipo === t) })).filter((g) => g.items.length)

  return (
    <div>
      <Encabezado titulo="Avisos de hoy" sub={pendientes ? `${pendientes} mensajes por enviar` : 'Todo al día ✨'} />

      <p className="mb-4 rounded-2xl bg-white p-3 text-xs text-stone-500 ring-1 ring-stone-200">
        La app arma el mensaje por ti. Toca <b>WhatsApp</b>, revisa el texto y envíalo. Así nadie se te olvida y llenas los huecos de la agenda.
      </p>

      {porVerificar.length > 0 && (
        <section className="mb-5">
          <h2 className="mb-2 text-sm font-semibold">🧾 Comprobantes de Yappy por verificar</h2>
          <div className="space-y-2">
            {porVerificar.map((c) => (
              <div key={c.id} className="tarjeta flex items-center gap-3 p-3">
                <Link to={`/app/cita/${c.id}`} className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{L.clienta(c.clientaId)?.nombre}</div>
                  <div className="truncate text-xs text-stone-500">
                    {f(c.inicio, 'EEE d')} {hora(c.inicio)} · abono {dinero(c.abono)}
                  </div>
                </Link>
                <button className="boton-primario px-3 py-2" onClick={() => setEstado(c.id, 'confirmada')}>
                  <Icono n="check" className="size-4" /> Recibido
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {grupos.map(({ t, items }) => (
        <section key={t} className="mb-5">
          <h2 className="mb-2 text-sm font-semibold">
            {TIPOS[t].emoji} {TIPOS[t].label} <span className="font-normal text-stone-400">({items.length})</span>
          </h2>
          <div className="space-y-2">
            {items.map((a) => {
              const hecho = hechos[a.id] === hoy
              return (
                <div key={a.id} className={`tarjeta flex items-center gap-3 p-3 ${hecho ? 'opacity-50' : ''}`}>
                  <Link to={a.citaId ? `/app/cita/${a.citaId}` : `/app/clientas/${a.clienta.id}`} className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{a.titulo}</div>
                    <div className="truncate text-xs text-stone-500">{a.detalle}</div>
                  </Link>
                  {hecho ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Icono n="check" className="size-4" /> Enviado
                    </span>
                  ) : (
                    <a href={a.link} target="_blank" rel="noreferrer" onClick={() => marcar(a.id, hoy)} className="boton-wa px-3 py-2">
                      <IconoWhatsApp className="size-4" /> WhatsApp
                    </a>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
      {!grupos.length && !porVerificar.length && <Vacio>No hay avisos pendientes 🎉</Vacio>}
    </div>
  )
}

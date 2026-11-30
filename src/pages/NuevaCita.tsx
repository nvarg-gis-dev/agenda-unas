import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { addDays, format, startOfDay } from 'date-fns'
import { useStaffVisible, useStore } from '../store/useStore'
import { horaEnDia, horariosLibres, seTraslapa } from '../lib/agenda'
import { dinero, duracion, f, hora } from '../lib/format'
import { useLookup } from '../lib/hooks'
import { Encabezado } from '../components/ui'
import Icono from '../components/Icono'

export default function NuevaCita() {
  const [params] = useSearchParams()
  const nav = useNavigate()
  const clientas = useStore((s) => s.clientas)
  const servicios = useStore((s) => s.servicios)
  const ajustes = useStore((s) => s.ajustes)
  const addCita = useStore((s) => s.addCita)
  const addClienta = useStore((s) => s.addClienta)
  const todas = useStore((s) => s.citas)
  const staff = useStaffVisible()
  const L = useLookup()

  const [clientaId, setClientaId] = useState(params.get('c') ?? '')
  const [busqueda, setBusqueda] = useState('')
  const [nueva, setNueva] = useState<{ nombre: string; telefono: string } | null>(null)
  const [sel, setSel] = useState<string[]>([])
  const [staffId, setStaffId] = useState(params.get('s') ?? staff[0].id)
  const [fecha, setFecha] = useState(params.get('d') ?? format(new Date(), 'yyyy-MM-dd'))
  const [horaSel, setHoraSel] = useState(params.get('h') ?? '')
  const [abonoPagado, setAbonoPagado] = useState(false)
  const [notas, setNotas] = useState('')

  const elegidos = sel.map((id) => L.servicio(id)!).filter(Boolean)
  const dur = elegidos.reduce((a, s) => a + s.duracionMin, 0)
  const total = elegidos.reduce((a, s) => a + s.precio, 0)
  const abono = elegidos.reduce((a, s) => a + s.abono, 0)
  const dia = startOfDay(new Date(fecha + 'T00:00'))
  const libres = useMemo(() => (dur ? horariosLibres(dia, dur, staffId, todas, ajustes) : []), [dur, fecha, staffId, todas, ajustes])
  const inicio = horaSel ? horaEnDia(dia, horaSel) : null
  const choque = inicio && dur ? seTraslapa(inicio, dur, todas, staffId) : undefined

  const filtradas = clientas
    .filter((c) => c.nombre.toLowerCase().includes(busqueda.toLowerCase()) || c.telefono.includes(busqueda))
    .slice(0, 6)
  const clienta = L.clienta(clientaId)
  const listo = (clienta || (nueva?.nombre && nueva.telefono.length >= 7)) && sel.length && inicio

  const guardar = () => {
    if (!listo || !inicio) return
    const cid = clienta ? clienta.id : addClienta({ nombre: nueva!.nombre.trim(), telefono: nueva!.telefono.replace(/\D/g, '') }).id
    const pagado = abono === 0 || abonoPagado
    const cita = addCita({
      clientaId: cid,
      staffId,
      servicioIds: sel,
      inicio: inicio.toISOString(),
      duracionMin: dur,
      total,
      abono,
      abonoPagado: pagado,
      estado: pagado ? 'confirmada' : 'pendiente_abono',
      origen: 'manual',
      notas: notas || undefined,
    })
    nav(`/app/cita/${cita.id}`, { replace: true })
  }

  const categorias = ['Manos', 'Pies', 'Extras'] as const

  return (
    <div className="pb-28">
      <Encabezado titulo="Nueva cita" atras />

      {/* Clienta */}
      <section className="mb-5">
        <label className="etiqueta">Clienta</label>
        {clienta ? (
          <div className="tarjeta flex items-center justify-between p-3">
            <div>
              <div className="font-semibold">{clienta.nombre}</div>
              {clienta.alergias && <div className="text-xs text-rose-600">⚠ {clienta.alergias}</div>}
            </div>
            <button className="text-sm font-semibold text-marca" onClick={() => setClientaId('')}>
              Cambiar
            </button>
          </div>
        ) : nueva ? (
          <div className="tarjeta space-y-2 p-3">
            <input className="campo" placeholder="Nombre" value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} autoFocus />
            <input
              className="campo"
              placeholder="WhatsApp (ej. 6123-4567)"
              inputMode="tel"
              value={nueva.telefono}
              onChange={(e) => setNueva({ ...nueva, telefono: e.target.value })}
            />
            <button className="text-sm font-semibold text-stone-500" onClick={() => setNueva(null)}>
              ← Buscar clienta existente
            </button>
          </div>
        ) : (
          <div className="tarjeta p-2">
            <div className="flex items-center gap-2 px-2">
              <Icono n="buscar" className="size-4 text-stone-400" />
              <input className="w-full py-2 text-sm outline-none" placeholder="Buscar por nombre o teléfono" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
            <div className="mt-1 divide-y divide-stone-100">
              {filtradas.map((c) => (
                <button key={c.id} onClick={() => setClientaId(c.id)} className="block w-full px-2 py-2 text-left text-sm hover:bg-stone-50">
                  {c.nombre}
                </button>
              ))}
              <button onClick={() => setNueva({ nombre: busqueda, telefono: '' })} className="block w-full px-2 py-2 text-left text-sm font-semibold text-marca">
                + Clienta nueva {busqueda && `"${busqueda}"`}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Servicios */}
      <section className="mb-5">
        <label className="etiqueta">Servicios</label>
        {categorias.map((cat) => (
          <div key={cat} className="mb-2">
            <div className="mb-1.5 text-xs text-stone-400">{cat}</div>
            <div className="flex flex-wrap gap-2">
              {servicios
                .filter((s) => s.categoria === cat)
                .map((s) => {
                  const on = sel.includes(s.id)
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSel(on ? sel.filter((x) => x !== s.id) : [...sel, s.id])
                        setHoraSel('')
                      }}
                      className={on ? 'chip-on' : 'chip-off'}
                    >
                      {s.nombre} · {dinero(s.precio)}
                    </button>
                  )
                })}
            </div>
          </div>
        ))}
        {dur > 0 && (
          <div className="mt-2 rounded-xl bg-marca-suave px-3 py-2 text-sm text-marca-oscura">
            ⏱ {duracion(dur)} · Total {dinero(total)} {abono > 0 && `· Abono ${dinero(abono)}`}
          </div>
        )}
      </section>

      {staff.length > 1 && (
        <section className="mb-5">
          <label className="etiqueta">Manicurista</label>
          <div className="flex flex-wrap gap-2">
            {staff.map((s) => (
              <button key={s.id} onClick={() => setStaffId(s.id)} className={staffId === s.id ? 'chip-on' : 'chip-off'}>
                {s.nombre}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Fecha y hora */}
      <section className="mb-5">
        <label className="etiqueta">Fecha</label>
        <div className="sin-scroll -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
          {Array.from({ length: 14 }, (_, i) => addDays(startOfDay(new Date()), i)).map((d) => {
            const k = format(d, 'yyyy-MM-dd')
            const cerrado = !ajustes.dias.includes(d.getDay())
            return (
              <button
                key={k}
                onClick={() => {
                  setFecha(k)
                  setHoraSel('')
                }}
                className={`w-12 shrink-0 rounded-2xl py-2 text-center ${fecha === k ? 'bg-marca text-white' : 'bg-white ring-1 ring-stone-200'} ${cerrado ? 'opacity-40' : ''}`}
              >
                <div className="text-[10px] font-medium uppercase">{f(d, 'EEE').slice(0, 3)}</div>
                <div className="text-lg leading-tight font-bold">{format(d, 'd')}</div>
              </button>
            )
          })}
        </div>
        <label className="etiqueta">Hora</label>
        {!dur ? (
          <p className="text-sm text-stone-500">Escoge el servicio primero para ver los horarios que alcanzan.</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {libres.map((t) => {
                const k = format(t, 'HH:mm')
                return (
                  <button key={k} onClick={() => setHoraSel(k)} className={horaSel === k ? 'chip-on' : 'chip-off'}>
                    {hora(t)}
                  </button>
                )
              })}
              {!libres.length && <p className="text-sm text-stone-500">No hay espacio de {duracion(dur)} este día.</p>}
            </div>
            <div className="mt-3 flex items-center gap-2 text-sm text-stone-500">
              <span>u otra hora:</span>
              <input type="time" className="campo w-32" value={horaSel} onChange={(e) => setHoraSel(e.target.value)} />
            </div>
            {choque && (
              <div className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200">
                ⚠ Choca con la cita de {L.clienta(choque.clientaId)?.nombre} a las {hora(choque.inicio)}
              </div>
            )}
          </>
        )}
      </section>

      {abono > 0 && (
        <label className="tarjeta mb-5 flex items-center gap-3 p-3 text-sm">
          <input type="checkbox" className="size-5 accent-marca" checked={abonoPagado} onChange={(e) => setAbonoPagado(e.target.checked)} />
          <span className="flex-1">
            Ya pagó el abono de <b>{dinero(abono)}</b>
            <span className="block text-xs text-stone-500">Si no, la cita queda como "Falta abono" y te sale en Avisos</span>
          </span>
        </label>
      )}

      <section className="mb-5">
        <label className="etiqueta">Notas</label>
        <textarea className="campo" rows={2} placeholder="Diseño que pidió, referencia de Instagram…" value={notas} onChange={(e) => setNotas(e.target.value)} />
      </section>

      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-stone-200 bg-crema/95 p-3 backdrop-blur">
        <div className="mx-auto max-w-lg">
          <button className="boton-primario w-full py-3" disabled={!listo} onClick={guardar}>
            {inicio && dur ? `Agendar ${f(inicio, 'EEE d')} · ${hora(inicio)}` : 'Agendar cita'}
          </button>
        </div>
      </div>
    </div>
  )
}

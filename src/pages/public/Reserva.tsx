import { useMemo, useState, type ChangeEvent } from 'react'
import { addDays, format, startOfDay } from 'date-fns'
import { useStaffVisible, useStore } from '../../store/useStore'
import { horariosLibres } from '../../lib/agenda'
import { capital, dinero, duracion, f, hora } from '../../lib/format'
import { linkWhatsApp } from '../../lib/whatsapp'
import { DISENOS } from '../../data/seed'
import { DemoBanner } from '../../components/DemoBanner'
import { DisenoTile, comprimirImagen } from '../../components/ui'
import Icono, { IconoWhatsApp } from '../../components/Icono'
import type { Cita } from '../../types'

export default function Reserva() {
  const a = useStore((s) => s.ajustes)
  const servicios = useStore((s) => s.servicios)
  const citas = useStore((s) => s.citas)
  const clientas = useStore((s) => s.clientas)
  const addCita = useStore((s) => s.addCita)
  const addClienta = useStore((s) => s.addClienta)
  const staff = useStaffVisible()

  const [sel, setSel] = useState<string[]>([])
  const [staffSel, setStaffSel] = useState('cualquiera')
  const [fecha, setFecha] = useState<string>('')
  const [slot, setSlot] = useState<{ t: string; staffId: string } | null>(null)
  const [nombre, setNombre] = useState('')
  const [tel, setTel] = useState('')
  const [comprobante, setComprobante] = useState<string>()
  const [lista, setLista] = useState<Cita | null>(null)

  const elegidos = servicios.filter((s) => sel.includes(s.id))
  const dur = elegidos.reduce((x, s) => x + s.duracionMin, 0)
  const total = elegidos.reduce((x, s) => x + s.precio, 0)
  const abono = elegidos.reduce((x, s) => x + s.abono, 0)
  const dias = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(startOfDay(new Date()), i)).filter((d) => a.dias.includes(d.getDay())), [a.dias])

  // horarios libres: si es "cualquiera", unimos los de todo el equipo
  const libres = useMemo(() => {
    if (!dur || !fecha) return []
    const dia = new Date(fecha + 'T00:00')
    const candidatas = staffSel === 'cualquiera' ? staff : staff.filter((s) => s.id === staffSel)
    const mapa = new Map<string, string>()
    for (const st of candidatas) for (const t of horariosLibres(dia, dur, st.id, citas, a)) if (!mapa.has(t.toISOString())) mapa.set(t.toISOString(), st.id)
    return [...mapa.entries()].sort(([x], [y]) => x.localeCompare(y)).map(([t, staffId]) => ({ t, staffId }))
  }, [dur, fecha, staffSel, staff, citas, a])

  const datosOk = nombre.trim().length > 1 && tel.replace(/\D/g, '').length >= 7

  const reservar = (pagado: boolean) => {
    if (!slot || !datosOk) return
    const telefono = tel.replace(/\D/g, '')
    const existente = clientas.find((c) => !c.demo && c.telefono === telefono)
    const cid = existente?.id ?? addClienta({ nombre: nombre.trim(), telefono }).id
    const cita = addCita({
      clientaId: cid,
      staffId: slot.staffId,
      servicioIds: sel,
      inicio: slot.t,
      duracionMin: dur,
      total,
      abono,
      abonoPagado: abono === 0,
      estado: abono === 0 ? 'confirmada' : pagado ? 'por_verificar' : 'pendiente_abono',
      origen: 'link',
      comprobante,
    })
    setLista(cita)
    window.scrollTo(0, 0)
  }

  const subir = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setComprobante(await comprimirImagen(file, 700))
  }

  if (lista) {
    const ini = new Date(lista.inicio)
    const texto = `Hola! Soy ${nombre.trim()}, acabo de reservar ${elegidos.map((s) => s.nombre).join(' + ')} para el ${f(ini, "EEEE d 'de' MMMM")} a las ${hora(ini)} 💅${
      lista.estado === 'por_verificar' ? ' Ya envié el abono por Yappy.' : ''
    }`
    return (
      <div className="mx-auto min-h-dvh max-w-lg">
        <DemoBanner />
        <div className="px-5 pt-12 text-center">
          <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <Icono n="check" className="size-8" />
          </div>
          <h1 className="text-2xl font-bold">{lista.estado === 'confirmada' ? '¡Cita confirmada!' : '¡Cita separada!'}</h1>
          <p className="mt-2 text-stone-600">
            {capital(f(ini, "EEEE d 'de' MMMM"))} a las {hora(ini)}
            <br />
            {elegidos.map((s) => s.nombre).join(' + ')} · {dinero(total)}
          </p>
          {lista.estado === 'por_verificar' && <p className="mt-3 text-sm text-stone-500">{a.duena} va a verificar tu abono y te confirma por WhatsApp.</p>}
          {lista.estado === 'pendiente_abono' && (
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              Recuerda enviar el abono de {dinero(abono)} por Yappy al <b>{a.yappy}</b> para confirmar tu espacio.
            </p>
          )}
          <a href={linkWhatsApp(a.telefono, texto)} target="_blank" rel="noreferrer" className="boton-wa mt-6 w-full py-3">
            <IconoWhatsApp /> Avisar a {a.duena} por WhatsApp
          </a>
          <p className="mt-8 rounded-2xl bg-white p-3 text-xs text-stone-500 ring-1 ring-stone-200">
            👀 Demo: toca <b>"Ver panel de la manicurista"</b> arriba para ver cómo le llega esta cita.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto min-h-dvh max-w-lg pb-16">
      <DemoBanner />
      <header className="bg-gradient-to-b from-marca-suave to-crema px-5 pt-8 pb-4 text-center">
        <div className="mx-auto mb-3 grid size-20 place-items-center rounded-full bg-white text-3xl shadow-sm ring-4 ring-white">💅</div>
        <h1 className="text-2xl font-bold">{a.negocio}</h1>
        <p className="text-sm text-stone-600">
          {a.zona} · {a.instagram}
        </p>
      </header>

      <div className="space-y-6 px-5">
        <section>
          <h2 className="mb-2 text-sm font-semibold text-stone-500">Algunos trabajos</h2>
          <div className="sin-scroll -mx-5 flex gap-2 overflow-x-auto px-5">
            {DISENOS.slice(0, 8).map((d) => (
              <div key={d.id} className="w-28 shrink-0">
                <DisenoTile id={d.id} />
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-2 font-semibold">1. ¿Qué te quieres hacer?</h2>
          <div className="tarjeta divide-y divide-stone-100">
            {servicios.map((s) => {
              const on = sel.includes(s.id)
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setSel(on ? sel.filter((x) => x !== s.id) : [...sel, s.id])
                    setSlot(null)
                  }}
                  className="flex w-full items-center gap-3 px-3 py-3 text-left"
                >
                  <span className={`grid size-5 shrink-0 place-items-center rounded-md ring-1 ${on ? 'bg-marca text-white ring-marca' : 'ring-stone-300'}`}>
                    {on && <Icono n="check" className="size-3.5" />}
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium">{s.nombre}</span>
                    <span className="text-xs text-stone-500">
                      {duracion(s.duracionMin)}
                      {s.descripcion && ` · ${s.descripcion}`}
                    </span>
                  </span>
                  <span className="font-semibold">{dinero(s.precio)}</span>
                </button>
              )
            })}
          </div>
        </section>

        {dur > 0 && staff.length > 1 && (
          <section>
            <h2 className="mb-2 font-semibold">2. ¿Con quién?</h2>
            <div className="flex flex-wrap gap-2">
              {[{ id: 'cualquiera', nombre: 'La que esté libre' }, ...staff].map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setStaffSel(s.id)
                    setSlot(null)
                  }}
                  className={staffSel === s.id ? 'chip-on' : 'chip-off'}
                >
                  {s.nombre}
                </button>
              ))}
            </div>
          </section>
        )}

        {dur > 0 && (
          <section>
            <h2 className="mb-2 font-semibold">{staff.length > 1 ? '3' : '2'}. Escoge día y hora</h2>
            <div className="sin-scroll -mx-5 mb-3 flex gap-2 overflow-x-auto px-5">
              {dias.map((d) => {
                const k = format(d, 'yyyy-MM-dd')
                return (
                  <button
                    key={k}
                    onClick={() => {
                      setFecha(k)
                      setSlot(null)
                    }}
                    className={`w-14 shrink-0 rounded-2xl py-2 text-center ${fecha === k ? 'bg-marca text-white' : 'bg-white ring-1 ring-stone-200'}`}
                  >
                    <div className="text-[10px] font-medium uppercase">{f(d, 'EEE').slice(0, 3)}</div>
                    <div className="text-lg leading-tight font-bold">{format(d, 'd')}</div>
                    <div className="text-[10px]">{f(d, 'MMM')}</div>
                  </button>
                )
              })}
            </div>
            {fecha && (
              <div className="flex flex-wrap gap-2">
                {libres.map((x) => (
                  <button key={x.t} onClick={() => setSlot(x)} className={slot?.t === x.t ? 'chip-on' : 'chip-off'}>
                    {hora(x.t)}
                  </button>
                ))}
                {!libres.length && <p className="text-sm text-stone-500">Ese día ya está lleno 😔 Prueba otro.</p>}
              </div>
            )}
          </section>
        )}

        {slot && (
          <section>
            <h2 className="mb-2 font-semibold">Tus datos</h2>
            <div className="space-y-2">
              <input className="campo" placeholder="Nombre y apellido" value={nombre} onChange={(e) => setNombre(e.target.value)} />
              <input className="campo" placeholder="WhatsApp (ej. 6123-4567)" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} />
            </div>
          </section>
        )}

        {slot && datosOk && (
          <section className="tarjeta p-4">
            <h2 className="mb-2 font-semibold">Resumen</h2>
            <div className="text-sm text-stone-600">
              {capital(f(slot.t, "EEEE d 'de' MMMM"))} · {hora(slot.t)}
              {staff.length > 1 && ` · con ${staff.find((s) => s.id === slot.staffId)?.nombre}`}
              <br />
              {elegidos.map((s) => s.nombre).join(' + ')} · <b>{dinero(total)}</b>
            </div>
            {abono > 0 ? (
              <div className="mt-4 rounded-2xl bg-marca-suave p-4">
                <div className="text-sm font-semibold text-marca-oscura">Para separar tu cita: abono de {dinero(abono)}</div>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-stone-700">
                  <li>
                    Abre Yappy y envía <b>{dinero(abono)}</b> al <b>{a.yappy}</b> ({a.duena})
                  </li>
                  <li>Sube la captura del comprobante (opcional)</li>
                  <li>El resto ({dinero(total - abono)}) lo pagas el día de la cita</li>
                </ol>
                <label className="boton-secundario mt-3 w-full cursor-pointer">
                  <Icono n="camara" className="size-4" /> {comprobante ? 'Comprobante listo ✓' : 'Subir comprobante'}
                  <input type="file" accept="image/*" className="hidden" onChange={subir} />
                </label>
                <button className="boton-primario mt-2 w-full py-3" onClick={() => reservar(true)}>
                  Ya envié el abono
                </button>
                <button className="mt-2 w-full text-center text-sm text-stone-500 underline" onClick={() => reservar(false)}>
                  Lo envío en un momento
                </button>
                <p className="mt-2 text-center text-[11px] text-stone-500">Si no llegas o cancelas con menos de 24 h, el abono no se devuelve.</p>
              </div>
            ) : (
              <button className="boton-primario mt-4 w-full py-3" onClick={() => reservar(false)}>
                Confirmar cita
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

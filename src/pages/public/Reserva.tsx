import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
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

const PASOS = ['Servicio', 'Día y hora', 'Tus datos', 'Confirmar'] as const
type Paso = 1 | 2 | 3 | 4

export default function Reserva() {
  const a = useStore((s) => s.ajustes)
  const servicios = useStore((s) => s.servicios)
  const citas = useStore((s) => s.citas)
  const clientas = useStore((s) => s.clientas)
  const addCita = useStore((s) => s.addCita)
  const addClienta = useStore((s) => s.addClienta)
  const staff = useStaffVisible()

  const [paso, setPaso] = useState<Paso>(1)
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

  // Si cambia el servicio, el día o la manicurista, la hora elegida solo se conserva si sigue libre
  useEffect(() => {
    if (lista || !slot) return
    const sigue = libres.find((x) => x.t === slot.t)
    if (!sigue) setSlot(null)
    else if (sigue.staffId !== slot.staffId) setSlot(sigue)
  }, [libres, slot, lista])

  const telDigitos = tel.replace(/\D/g, '')
  const nombreOk = nombre.trim().length > 1
  const telOk = telDigitos.length >= 7
  const datosOk = nombreOk && telOk

  // Motivo por el que no se puede avanzar (null = paso completo)
  const faltante: string | null =
    paso === 1
      ? sel.length
        ? null
        : 'Elige al menos un servicio para seguir.'
      : paso === 2
        ? !fecha
          ? 'Escoge un día para ver los horarios.'
          : !slot
            ? libres.length
              ? 'Escoge una hora para seguir.'
              : 'Ese día está lleno, prueba otro.'
            : null
        : paso === 3
          ? !nombreOk
            ? 'Escribe tu nombre y apellido.'
            : !telOk
              ? 'Escribe un WhatsApp válido (mínimo 7 dígitos).'
              : null
          : null

  // Al cambiar de paso: scroll arriba y foco en el título (sin robar el foco en la carga inicial)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const primeraVez = useRef(true)
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false
      return
    }
    window.scrollTo(0, 0)
    tituloRef.current?.focus({ preventScroll: true })
  }, [paso])

  const siguiente = () => {
    if (faltante || paso === 4) return
    setPaso((paso + 1) as Paso)
  }
  const atras = () => {
    if (paso > 1) setPaso((paso - 1) as Paso)
  }

  const reservar = (pagado: boolean) => {
    if (!slot || !datosOk) return
    const telefono = telDigitos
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

  const titulos: Record<Paso, string> = {
    1: '¿Qué te quieres hacer?',
    2: 'Escoge día y hora',
    3: 'Tus datos',
    4: 'Confirma tu cita',
  }
  const nombreStaff = (id: string) => staff.find((s) => s.id === id)?.nombre

  return (
    <div className="mx-auto min-h-dvh max-w-lg pb-36">
      <DemoBanner />

      {paso === 1 ? (
        <header className="bg-gradient-to-b from-marca-suave to-crema px-5 pt-8 pb-4 text-center">
          <div className="mx-auto mb-3 grid size-20 place-items-center rounded-full bg-white text-3xl shadow-sm ring-4 ring-white">💅</div>
          <h1 className="text-2xl font-bold">{a.negocio}</h1>
          <p className="text-sm text-stone-600">
            {a.zona} · {a.instagram}
          </p>
        </header>
      ) : (
        <header className="flex items-center justify-center gap-2 bg-marca-suave px-5 py-2.5">
          <span aria-hidden>💅</span>
          <h1 className="truncate text-sm font-bold">{a.negocio}</h1>
        </header>
      )}

      {/* Progreso + resumen compacto, fijos arriba */}
      <div className="sticky top-0 z-10 border-b border-stone-200/70 bg-crema/95 px-5 pt-3 pb-3 backdrop-blur">
        <div className="flex items-baseline justify-between text-xs font-semibold">
          <span className="text-marca-oscura">
            Paso {paso} de {PASOS.length}
          </span>
          <span className="text-stone-500">{PASOS[paso - 1]}</span>
        </div>
        <div className="mt-1.5 flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={PASOS.length} aria-valuenow={paso} aria-label={`Paso ${paso} de ${PASOS.length}`}>
          {PASOS.map((p, i) => (
            <span key={p} className={`h-1.5 flex-1 rounded-full ${i < paso ? 'bg-marca' : 'bg-stone-200'}`} />
          ))}
        </div>
        {paso >= 2 && (
          <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-white px-3 py-2 text-xs ring-1 ring-stone-200/70">
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{elegidos.map((s) => s.nombre).join(' + ')}</div>
              <div className="text-stone-500">
                {slot ? (
                  <>
                    {capital(f(slot.t, "EEE d 'de' MMM"))} · {hora(slot.t)}
                    {staff.length > 1 && ` · con ${nombreStaff(slot.staffId)}`}
                  </>
                ) : (
                  <>{duracion(dur)} · falta día y hora</>
                )}
              </div>
            </div>
            <div className="shrink-0 font-semibold">{dinero(total)}</div>
          </div>
        )}
      </div>

      <main className="px-5 pt-5">
        <h2 ref={tituloRef} tabIndex={-1} className="mb-4 text-xl font-bold outline-none">
          {titulos[paso]}
        </h2>

        {paso === 1 && (
          <div className="space-y-6">
            <div className="tarjeta divide-y divide-stone-100">
              {servicios.map((s) => {
                const on = sel.includes(s.id)
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSel(on ? sel.filter((x) => x !== s.id) : [...sel, s.id])}
                    className="flex min-h-16 w-full items-center gap-3 px-4 py-3.5 text-left"
                  >
                    <span className={`grid size-6 shrink-0 place-items-center rounded-md ring-1 ${on ? 'bg-marca text-white ring-marca' : 'ring-stone-300'}`}>
                      {on && <Icono n="check" className="size-4" />}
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
            <p className="-mt-3 text-xs text-stone-500">Puedes elegir más de uno.</p>

            <section>
              <h3 className="mb-2 text-sm font-semibold text-stone-500">Algunos trabajos</h3>
              <div className="sin-scroll -mx-5 flex gap-2 overflow-x-auto px-5">
                {DISENOS.slice(0, 8).map((d) => (
                  <div key={d.id} className="w-28 shrink-0">
                    <DisenoTile id={d.id} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {paso === 2 && (
          <div className="space-y-6">
            {staff.length > 1 && (
              <section>
                <h3 className="mb-2 font-semibold">¿Con quién?</h3>
                <div className="flex flex-wrap gap-2">
                  {[{ id: 'cualquiera', nombre: 'La que esté libre' }, ...staff].map((s) => (
                    <button key={s.id} type="button" aria-pressed={staffSel === s.id} onClick={() => setStaffSel(s.id)} className={`${staffSel === s.id ? 'chip-on' : 'chip-off'} px-4 py-2.5`}>
                      {s.nombre}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h3 className="mb-2 font-semibold">Día</h3>
              <div className="sin-scroll -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
                {dias.map((d) => {
                  const k = format(d, 'yyyy-MM-dd')
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={fecha === k}
                      aria-label={capital(f(d, "EEEE d 'de' MMMM"))}
                      onClick={() => setFecha(k)}
                      className={`w-16 shrink-0 rounded-2xl py-2.5 text-center ${fecha === k ? 'bg-marca text-white' : 'bg-white ring-1 ring-stone-200'}`}
                    >
                      <div className="text-[11px] font-medium uppercase">{f(d, 'EEE').slice(0, 3)}</div>
                      <div className="text-xl leading-tight font-bold">{format(d, 'd')}</div>
                      <div className="text-[11px]">{f(d, 'MMM')}</div>
                    </button>
                  )
                })}
              </div>
            </section>

            {fecha && (
              <section>
                <h3 className="mb-2 font-semibold">Hora</h3>
                {libres.length ? (
                  <div className="grid grid-cols-3 gap-2">
                    {libres.map((x) => (
                      <button key={x.t} type="button" aria-pressed={slot?.t === x.t} onClick={() => setSlot(x)} className={`${slot?.t === x.t ? 'chip-on' : 'chip-off'} rounded-xl py-3`}>
                        {hora(x.t)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-stone-500">Ese día ya está lleno 😔 Prueba otro.</p>
                )}
              </section>
            )}
          </div>
        )}

        {paso === 3 && (
          <form
            id="form-datos"
            className="space-y-4"
            onSubmit={(e: FormEvent) => {
              e.preventDefault()
              siguiente()
            }}
          >
            <div>
              <label htmlFor="r-nombre" className="etiqueta">
                Nombre
              </label>
              <input id="r-nombre" className="campo py-3 text-base" placeholder="Nombre y apellido" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </div>
            <div>
              <label htmlFor="r-tel" className="etiqueta">
                WhatsApp
              </label>
              <input
                id="r-tel"
                className="campo py-3 text-base"
                placeholder="WhatsApp (ej. 6123-4567)"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={tel}
                onChange={(e) => setTel(e.target.value)}
              />
              <p className="mt-1 text-xs text-stone-500">Por aquí te confirmamos la cita.</p>
            </div>
            {/* botón oculto para que "Enter" en el teclado avance */}
            <button type="submit" className="hidden" tabIndex={-1} aria-hidden />
          </form>
        )}

        {paso === 4 && slot && (
          <div className="space-y-4">
            <section className="tarjeta p-4">
              <h3 className="mb-3 text-sm font-semibold text-stone-500">Resumen</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-stone-500">Servicio</dt>
                  <dd className="text-right font-medium">{elegidos.map((s) => s.nombre).join(' + ')}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-stone-500">Día</dt>
                  <dd className="text-right font-medium">{capital(f(slot.t, "EEEE d 'de' MMMM"))}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-stone-500">Hora</dt>
                  <dd className="text-right font-medium">
                    {hora(slot.t)} <span className="font-normal text-stone-500">({duracion(dur)})</span>
                  </dd>
                </div>
                {staff.length > 1 && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-stone-500">Con</dt>
                    <dd className="text-right font-medium">{nombreStaff(slot.staffId)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-stone-500">A nombre de</dt>
                  <dd className="text-right font-medium">{nombre.trim()}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-stone-100 pt-2 text-base">
                  <dt className="font-semibold">Precio</dt>
                  <dd className="font-bold">{dinero(total)}</dd>
                </div>
              </dl>
            </section>

            {abono > 0 ? (
              <section className="rounded-2xl bg-marca-suave p-4">
                <div className="text-sm font-semibold text-marca-oscura">Para separar tu cita: abono de {dinero(abono)}</div>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-stone-700">
                  <li>
                    Abre Yappy y envía <b>{dinero(abono)}</b> al <b>{a.yappy}</b> ({a.duena})
                  </li>
                  <li>Sube la captura del comprobante (opcional)</li>
                  <li>El resto ({dinero(total - abono)}) lo pagas el día de la cita</li>
                </ol>
                <label className="boton-secundario mt-4 w-full cursor-pointer py-3">
                  <Icono n="camara" className="size-4" /> {comprobante ? 'Comprobante listo ✓' : 'Subir comprobante'}
                  <input type="file" accept="image/*" className="hidden" onChange={subir} />
                </label>
                <button type="button" className="boton-primario mt-2 w-full py-3.5 text-base" onClick={() => reservar(true)}>
                  Ya envié el abono
                </button>
                <button type="button" className="mt-3 w-full py-2 text-center text-sm text-stone-500 underline" onClick={() => reservar(false)}>
                  Lo envío en un momento
                </button>
                <p className="mt-2 text-center text-[11px] text-stone-500">Si no llegas o cancelas con menos de 24 h, el abono no se devuelve.</p>
              </section>
            ) : (
              <button type="button" className="boton-primario w-full py-3.5 text-base" onClick={() => reservar(false)}>
                Confirmar cita
              </button>
            )}
          </div>
        )}
      </main>

      {/* Navegación fija abajo */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200/70 bg-crema/95 backdrop-blur" aria-label="Pasos de la reserva">
        <div className="mx-auto max-w-lg px-5 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <p id="r-faltante" aria-live="polite" className="min-h-5 text-center text-xs text-stone-500">
            {paso < 4 ? faltante : ''}
          </p>
          <div className="mt-1 flex gap-2">
            {paso > 1 && (
              <button type="button" onClick={atras} className={`boton-secundario py-3.5 text-base ${paso === 4 ? 'w-full' : 'w-1/3'}`}>
                <Icono n="atras" className="size-4" /> Atrás
              </button>
            )}
            {paso < 4 && (
              <button type="button" onClick={siguiente} disabled={!!faltante} aria-describedby="r-faltante" className="boton-primario flex-1 py-3.5 text-base">
                Siguiente
              </button>
            )}
          </div>
        </div>
      </nav>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { addDays, differenceInMinutes, format, isSameDay, isToday, isTomorrow, startOfDay, startOfWeek } from 'date-fns'
import { useCitasVisibles, useStaffVisible, useStore } from '../store/useStore'
import { citasDelDia, finDe, horaEnDia, ocupa } from '../lib/agenda'
import { capital, dinero, duracion, f, hora } from '../lib/format'
import { useLookup } from '../lib/hooks'
import type { Cita, Staff } from '../types'
import { EstadoChip, Stat, Vacio } from '../components/ui'
import Icono from '../components/Icono'

export default function Hoy() {
  const [params, setParams] = useSearchParams()
  const dia = params.get('d') ? startOfDay(new Date(params.get('d') + 'T00:00')) : startOfDay(new Date())
  const vista = params.get('v') === 'semana' ? 'semana' : 'dia'
  const [filtroStaff, setFiltroStaff] = useState<string>('todas')
  const citas = useCitasVisibles()
  const staff = useStaffVisible()
  const modo = useStore((s) => s.ajustes.modo)
  const ajustes = useStore((s) => s.ajustes)

  const ir = (d: Date, v = vista) => setParams({ d: format(d, 'yyyy-MM-dd'), v }, { replace: true })
  const titulo = isToday(dia) ? 'Hoy' : isTomorrow(dia) ? 'Mañana' : capital(f(dia, 'EEEE d'))

  const citasStaff = filtroStaff === 'todas' ? citas : citas.filter((c) => c.staffId === filtroStaff)
  const delDia = citasDelDia(citasStaff, dia)
  const activas = delDia.filter(ocupa)
  const porVerificar = citas.filter((c) => c.estado === 'por_verificar' && new Date(c.inicio) > new Date()).length

  const tira = useMemo(() => Array.from({ length: 21 }, (_, i) => addDays(startOfDay(new Date()), i - 3)), [])

  return (
    <div>
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{vista === 'semana' ? 'Semana' : titulo}</h1>
          <p className="text-sm text-stone-500">{capital(f(dia, "MMMM yyyy"))}</p>
        </div>
        <div className="flex rounded-xl bg-stone-200/60 p-1 text-sm font-medium">
          {(['dia', 'semana'] as const).map((v) => (
            <button key={v} onClick={() => ir(dia, v)} className={`rounded-lg px-3 py-1 ${vista === v ? 'bg-white shadow-sm' : 'text-stone-500'}`}>
              {v === 'dia' ? 'Día' : 'Semana'}
            </button>
          ))}
        </div>
      </div>

      {vista === 'dia' && (
        <div className="sin-scroll -mx-4 mb-4 flex gap-2 overflow-x-auto px-4" ref={(el) => {
            el?.querySelector('[data-sel]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
          }}>
          {tira.map((d) => {
            const sel = isSameDay(d, dia)
            const n = citasDelDia(citasStaff, d).filter(ocupa).length
            const cerrado = !ajustes.dias.includes(d.getDay())
            return (
              <button
                key={d.toISOString()}
                data-sel={sel ? '' : undefined}
                onClick={() => ir(d)}
                className={`flex w-12 shrink-0 flex-col items-center rounded-2xl py-2 ${sel ? 'bg-marca text-white' : 'bg-white ring-1 ring-stone-200'} ${cerrado && !sel ? 'opacity-40' : ''}`}
              >
                <span className="text-[10px] font-medium uppercase">{f(d, 'EEE').slice(0, 3)}</span>
                <span className="text-lg leading-tight font-bold">{format(d, 'd')}</span>
                <span className={`mt-0.5 h-1.5 w-1.5 rounded-full ${n ? (sel ? 'bg-white' : 'bg-marca') : 'bg-transparent'}`} />
              </button>
            )
          })}
        </div>
      )}

      {modo === 'salon' && (
        <div className="sin-scroll -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
          <button onClick={() => setFiltroStaff('todas')} className={filtroStaff === 'todas' ? 'chip-on' : 'chip-off'}>
            Todo el salón
          </button>
          {staff.map((s) => (
            <button key={s.id} onClick={() => setFiltroStaff(s.id)} className={filtroStaff === s.id ? 'chip-on' : 'chip-off'}>
              <span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: s.color }} />
              {s.nombre}
            </button>
          ))}
        </div>
      )}

      {porVerificar > 0 && (
        <Link to="/app/avisos" className="mb-4 flex items-center gap-3 rounded-2xl bg-sky-50 p-3 text-sm text-sky-900 ring-1 ring-sky-200">
          <span className="text-xl">🧾</span>
          <span className="flex-1">
            <b>{porVerificar} comprobante{porVerificar > 1 ? 's' : ''} de Yappy</b> por verificar
          </span>
          <Icono n="derecha" className="size-4" />
        </Link>
      )}

      {vista === 'dia' ? (
        <>
          <div className="mb-4 grid grid-cols-3 gap-2">
            <Stat label="Citas" valor={String(activas.length)} />
            <Stat label="Esperado" valor={dinero(activas.reduce((a, c) => a + c.total, 0))} />
            <Stat label="Horas" valor={(activas.reduce((a, c) => a + c.duracionMin, 0) / 60).toFixed(1)} />
          </div>
          {modo === 'salon' && filtroStaff === 'todas' ? (
            staff.map((s) => (
              <section key={s.id} className="mb-5">
                <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-stone-600">
                  <span className="size-2.5 rounded-full" style={{ background: s.color }} /> {s.nombre}
                  <span className="font-normal text-stone-400">· {delDia.filter((c) => c.staffId === s.id && ocupa(c)).length} citas</span>
                </h2>
                <Linea citas={delDia.filter((c) => c.staffId === s.id)} dia={dia} staff={s} />
              </section>
            ))
          ) : (
            <Linea citas={delDia} dia={dia} staff={staff.find((s) => s.id === filtroStaff) ?? staff[0]} />
          )}
        </>
      ) : (
        <Semana citas={citasStaff} desde={startOfWeek(dia, { weekStartsOn: 1 })} onDia={(d) => ir(d, 'dia')} />
      )}

      <Link
        to={`/app/nueva?d=${format(dia, 'yyyy-MM-dd')}${filtroStaff !== 'todas' ? `&s=${filtroStaff}` : ''}`}
        className="fixed right-4 bottom-24 z-30 grid size-14 place-items-center rounded-full bg-marca text-white shadow-lg shadow-marca/30 active:scale-95 sm:right-[calc(50%-15rem)]"
        aria-label="Nueva cita"
      >
        <Icono n="mas" className="size-7" />
      </Link>
    </div>
  )
}

function Linea({ citas, dia, staff }: { citas: Cita[]; dia: Date; staff: Staff }) {
  const ajustes = useStore((s) => s.ajustes)
  const L = useLookup()
  const multi = useStore((s) => s.ajustes.modo === 'salon')
  if (!ajustes.dias.includes(dia.getDay()) && !citas.length) return <Vacio>Día libre 🌴</Vacio>

  // intercalamos huecos libres de 1 hora o más
  const filas: ({ tipo: 'cita'; c: Cita } | { tipo: 'libre'; desde: Date; hasta: Date })[] = []
  let cursor = horaEnDia(dia, ajustes.apertura)
  const cierre = horaEnDia(dia, ajustes.cierre)
  for (const c of citas) {
    const ini = new Date(c.inicio)
    if (ocupa(c) && differenceInMinutes(ini, cursor) >= 60) filas.push({ tipo: 'libre', desde: cursor, hasta: ini })
    filas.push({ tipo: 'cita', c })
    if (ocupa(c) && finDe(c) > cursor) cursor = finDe(c)
  }
  if (differenceInMinutes(cierre, cursor) >= 60) filas.push({ tipo: 'libre', desde: cursor, hasta: cierre })

  return (
    <div className="space-y-2">
      {filas.map((fila, i) =>
        fila.tipo === 'libre' ? (
          <Link
            key={i}
            to={`/app/nueva?d=${format(dia, 'yyyy-MM-dd')}&h=${format(fila.desde, 'HH:mm')}&s=${staff.id}`}
            className="flex items-center gap-3 rounded-xl border border-dashed border-stone-300 px-3 py-2 text-xs text-stone-500 hover:bg-white"
          >
            <span className="w-16 shrink-0">{hora(fila.desde)}</span>
            <span className="flex-1">
              Libre hasta {hora(fila.hasta)} · {duracion(differenceInMinutes(fila.hasta, fila.desde))}
            </span>
            <span className="font-semibold text-marca">+ Agendar</span>
          </Link>
        ) : (
          <CitaFila key={fila.c.id} c={fila.c} color={multi ? L.staff(fila.c.staffId)?.color : undefined} />
        ),
      )}
    </div>
  )
}

export function CitaFila({ c, color, conFecha }: { c: Cita; color?: string; conFecha?: boolean }) {
  const L = useLookup()
  const cl = L.clienta(c.clientaId)
  const apagada = c.estado === 'cancelada' || c.estado === 'no_llego'
  return (
    <Link to={`/app/cita/${c.id}`} className={`tarjeta flex gap-3 p-3 ${apagada ? 'opacity-60' : ''}`}>
      <div className="w-16 shrink-0 text-right">
        {conFecha && <div className="text-[11px] font-semibold text-stone-500 uppercase">{f(c.inicio, 'EEE d')}</div>}
        <div className="text-sm font-bold">{hora(c.inicio)}</div>
        <div className="text-[11px] text-stone-400">{duracion(c.duracionMin)}</div>
      </div>
      <div className="w-1 shrink-0 rounded-full" style={{ background: color ?? '#e9c6cf' }} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="truncate font-semibold">{conFecha ? L.nombresServicios(c.servicioIds) : (cl?.nombre ?? 'Clienta')}</div>
          <div className="text-sm font-semibold">{dinero(c.total)}</div>
        </div>
        {!conFecha && <div className="truncate text-sm text-stone-500">{L.nombresServicios(c.servicioIds)}</div>}
        <div className="mt-1.5 flex items-center gap-2">
          <EstadoChip estado={c.estado} />
          {c.origen === 'link' && <span className="text-[11px] text-stone-400">vía link</span>}
          {cl?.alergias && !conFecha && <span className="text-[11px] text-rose-600">⚠ alergia</span>}
        </div>
      </div>
    </Link>
  )
}

function Semana({ citas, desde, onDia }: { citas: Cita[]; desde: Date; onDia: (d: Date) => void }) {
  const ajustes = useStore((s) => s.ajustes)
  const staff = useStaffVisible()
  const dias = Array.from({ length: 7 }, (_, i) => addDays(desde, i))
  const horasDia =
    (differenceInMinutes(horaEnDia(desde, ajustes.cierre), horaEnDia(desde, ajustes.apertura)) / 60) * staff.length
  const datos = dias.map((d) => {
    const cs = citasDelDia(citas, d).filter(ocupa)
    return { d, n: cs.length, total: cs.reduce((a, c) => a + c.total, 0), horas: cs.reduce((a, c) => a + c.duracionMin, 0) / 60 }
  })
  const totalSemana = datos.reduce((a, x) => a + x.total, 0)
  return (
    <div>
      <div className="mb-3 grid grid-cols-2 gap-2">
        <Stat label="Citas en la semana" valor={String(datos.reduce((a, x) => a + x.n, 0))} />
        <Stat label="Ingreso esperado" valor={dinero(totalSemana)} />
      </div>
      <div className="tarjeta divide-y divide-stone-100">
        {datos.map(({ d, n, total, horas }) => {
          const abierto = ajustes.dias.includes(d.getDay())
          const pct = abierto ? Math.min(100, (horas / horasDia) * 100) : 0
          return (
            <button key={d.toISOString()} onClick={() => onDia(d)} className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-stone-50">
              <div className={`w-12 text-center ${isToday(d) ? 'text-marca' : ''}`}>
                <div className="text-[11px] font-semibold uppercase">{f(d, 'EEE')}</div>
                <div className="text-lg leading-tight font-bold">{format(d, 'd')}</div>
              </div>
              <div className="flex-1">
                {abierto ? (
                  <>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>
                        {n} cita{n === 1 ? '' : 's'}
                      </span>
                      <span className="font-semibold">{dinero(total)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-stone-100" title={`${Math.round(pct)}% de la agenda ocupada`}>
                      <div className="h-full rounded-full bg-marca" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-1 text-[11px] text-stone-400">{Math.round(pct)}% ocupado</div>
                  </>
                ) : (
                  <span className="text-sm text-stone-400">Cerrado</span>
                )}
              </div>
              <Icono n="derecha" className="size-4 text-stone-400" />
            </button>
          )
        })}
      </div>
    </div>
  )
}

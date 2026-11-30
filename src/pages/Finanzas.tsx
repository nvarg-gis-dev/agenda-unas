import { useMemo, useState } from 'react'
import { addDays, addMonths, addWeeks, startOfMonth, startOfWeek, subWeeks } from 'date-fns'
import { useCitasVisibles, useStaffVisible, useStore } from '../store/useStore'
import { resumir } from '../lib/finanzas'
import { capital, dinero, f } from '../lib/format'
import { Encabezado, Hoja, Stat } from '../components/ui'
import Icono from '../components/Icono'

type Periodo = 'semana' | 'mes'

export default function Finanzas() {
  const [periodo, setPeriodo] = useState<Periodo>('mes')
  const [nuevoGasto, setNuevoGasto] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const citas = useCitasVisibles()
  const staff = useStaffVisible()
  const gastos = useStore((s) => s.gastos)
  const servicios = useStore((s) => s.servicios)
  const modo = useStore((s) => s.ajustes.modo)
  const borrarGasto = useStore((s) => s.deleteGasto)

  const hoy = new Date()
  const desde = periodo === 'semana' ? startOfWeek(hoy, { weekStartsOn: 1 }) : startOfMonth(hoy)
  const hasta = periodo === 'semana' ? addWeeks(desde, 1) : addMonths(desde, 1)
  const r = useMemo(() => resumir(citas, gastos, servicios, staff, desde, hasta), [citas, gastos, servicios, staff, periodo])

  // ingresos de las últimas 6 semanas
  const semanas = useMemo(() => {
    const ini = startOfWeek(hoy, { weekStartsOn: 1 })
    return Array.from({ length: 6 }, (_, i) => {
      const d = subWeeks(ini, 5 - i)
      return { d, monto: resumir(citas, [], servicios, staff, d, addDays(d, 7)).ingresos }
    })
  }, [citas, servicios, staff])
  const max = Math.max(...semanas.map((s) => s.monto), 1)
  const maxServ = Math.max(...r.porServicio.map((s) => s.monto), 1)
  const gastosPeriodo = gastos.filter((g) => new Date(g.fecha) >= desde && new Date(g.fecha) < hasta).sort((a, b) => b.fecha.localeCompare(a.fecha))

  return (
    <div>
      <Encabezado
        titulo="Finanzas"
        sub={periodo === 'mes' ? capital(f(desde, 'MMMM yyyy')) : `Semana del ${f(desde, "d 'de' MMM")}`}
        accion={
          <div className="flex rounded-xl bg-stone-200/60 p-1 text-sm font-medium">
            {(['semana', 'mes'] as const).map((p) => (
              <button key={p} onClick={() => setPeriodo(p)} className={`rounded-lg px-3 py-1 ${periodo === p ? 'bg-white shadow-sm' : 'text-stone-500'}`}>
                {capital(p)}
              </button>
            ))}
          </div>
        }
      />

      <div className="tarjeta mb-3 p-4">
        <div className="text-xs font-medium text-stone-500">Te quedó libre (ingresos − gastos{modo === 'salon' ? ' − comisiones' : ''})</div>
        <div className="text-4xl font-bold tracking-tight">{dinero(r.neto)}</div>
        <div className="mt-1 text-sm text-stone-500">
          Ingresos {dinero(r.ingresos)} · Gastos {dinero(r.gastos)}
          {modo === 'salon' && ` · Comisiones ${dinero(r.pagosStaff)}`}
        </div>
      </div>

      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stat label="Citas hechas" valor={String(r.citas)} />
        <Stat label="Ticket promedio" valor={dinero(Math.round(r.ticket))} />
        <Stat label="No llegaron" valor={String(r.noShows)} tono={r.noShows ? 'mal' : undefined} />
      </div>

      {r.noShows > 0 && (
        <div className="mb-4 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          Las clientas que no llegaron te costaron <b>{dinero(r.perdidoNoShow)}</b>. Los abonos te salvaron <b>{dinero(r.abonosRetenidos)}</b>. Pedir abono en todos los servicios largos reduce este número.
        </div>
      )}

      <section className="tarjeta mb-4 p-4">
        <h2 className="mb-1 text-sm font-semibold">Ingresos por semana</h2>
        <div className="mb-3 h-5 text-xs text-stone-500">
          {hover !== null ? `Semana del ${f(semanas[hover].d, "d 'de' MMM")}: ${dinero(semanas[hover].monto)}` : 'Toca una barra para ver el monto'}
        </div>
        <div className="flex h-36 items-end gap-2 border-b border-stone-200" role="img" aria-label="Ingresos de las últimas 6 semanas">
          {semanas.map((s, i) => (
            <button
              key={i}
              className="group flex h-full flex-1 items-end"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setHover(i)}
              aria-label={`Semana del ${f(s.d, "d 'de' MMM")}: ${dinero(s.monto)}`}
            >
              <div
                className={`w-full rounded-t-[4px] transition ${hover === i ? 'bg-marca-oscura' : i === semanas.length - 1 ? 'bg-marca/60' : 'bg-marca'}`}
                style={{ height: `${(s.monto / max) * 100}%`, minHeight: s.monto ? 4 : 0 }}
              />
            </button>
          ))}
        </div>
        <div className="mt-1.5 flex gap-2">
          {semanas.map((s, i) => (
            <div key={i} className="flex-1 text-center text-[10px] text-stone-400">
              {i === semanas.length - 1 ? 'Esta' : f(s.d, 'd MMM')}
            </div>
          ))}
        </div>
      </section>

      <section className="tarjeta mb-4 p-4">
        <h2 className="mb-3 text-sm font-semibold">Qué te deja más dinero</h2>
        <div className="space-y-2.5">
          {r.porServicio.slice(0, 6).map((s) => (
            <div key={s.nombre} title={`${s.cantidad} servicios`}>
              <div className="mb-1 flex justify-between text-sm">
                <span>
                  {s.nombre} <span className="text-stone-400">×{s.cantidad}</span>
                </span>
                <span className="font-semibold">{dinero(s.monto)}</span>
              </div>
              <div className="h-2 rounded-full bg-stone-100">
                <div className="h-full rounded-full bg-marca" style={{ width: `${(s.monto / maxServ) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {modo === 'salon' && (
        <section className="tarjeta mb-4 overflow-hidden">
          <h2 className="px-4 pt-4 pb-2 text-sm font-semibold">Por manicurista</h2>
          <table className="w-full text-sm">
            <thead className="text-xs text-stone-500">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Nombre</th>
                <th className="py-2 text-right font-medium">Citas</th>
                <th className="py-2 text-right font-medium">Vendió</th>
                <th className="px-4 py-2 text-right font-medium">Le toca</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {r.porStaff.map(({ staff: st, citas: n, monto, pago }) => (
                <tr key={st.id}>
                  <td className="px-4 py-2.5">
                    <span className="mr-2 inline-block size-2 rounded-full" style={{ background: st.color }} />
                    {st.nombre}
                    <span className="ml-1 text-xs text-stone-400">{st.comision ? `${Math.round(st.comision * 100)}%` : 'dueña'}</span>
                  </td>
                  <td className="py-2.5 text-right">{n}</td>
                  <td className="py-2.5 text-right">{dinero(monto)}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">{st.comision ? dinero(pago) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Gastos de materiales y local</h2>
          <button className="text-sm font-semibold text-marca" onClick={() => setNuevoGasto(true)}>
            + Agregar
          </button>
        </div>
        <div className="tarjeta divide-y divide-stone-100">
          {gastosPeriodo.map((g) => (
            <div key={g.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
              <div className="flex-1">
                <div>{g.concepto}</div>
                <div className="text-xs text-stone-400">{f(g.fecha, "d 'de' MMM")}</div>
              </div>
              <div className="font-semibold">{dinero(g.monto)}</div>
              <button onClick={() => borrarGasto(g.id)} className="p-1 text-stone-400 hover:text-rose-600" aria-label="Borrar gasto">
                <Icono n="basura" className="size-4" />
              </button>
            </div>
          ))}
          {!gastosPeriodo.length && <div className="p-4 text-center text-sm text-stone-400">Sin gastos en este periodo</div>}
        </div>
      </section>

      <Hoja abierta={nuevoGasto} onCerrar={() => setNuevoGasto(false)} titulo="Nuevo gasto">
        <FormGasto onListo={() => setNuevoGasto(false)} />
      </Hoja>
    </div>
  )
}

function FormGasto({ onListo }: { onListo: () => void }) {
  const add = useStore((s) => s.addGasto)
  const [concepto, setConcepto] = useState('')
  const [monto, setMonto] = useState('')
  const sugerencias = ['Polvo acrílico', 'Monómero', 'Geles', 'Esmaltes', 'Limas y desechables', 'Alquiler', 'Transporte']
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {sugerencias.map((s) => (
          <button key={s} onClick={() => setConcepto(s)} className={concepto === s ? 'chip-on' : 'chip-off'}>
            {s}
          </button>
        ))}
      </div>
      <input className="campo" placeholder="Concepto" value={concepto} onChange={(e) => setConcepto(e.target.value)} />
      <input className="campo" placeholder="Monto ($)" type="number" inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} />
      <button
        className="boton-primario w-full py-3"
        disabled={!concepto || !Number(monto)}
        onClick={() => {
          add({ concepto, monto: Number(monto), fecha: new Date().toISOString() })
          onListo()
        }}
      >
        Guardar gasto
      </button>
    </div>
  )
}

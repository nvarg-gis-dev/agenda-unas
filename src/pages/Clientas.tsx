import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { differenceInCalendarDays } from 'date-fns'
import { useCitasVisibles, useStore } from '../store/useStore'
import { useAvisos } from '../lib/hooks'
import { dinero, f } from '../lib/format'
import { Avatar, Encabezado } from '../components/ui'
import Icono from '../components/Icono'

type Orden = 'reciente' | 'gasto' | 'nombre'

export default function Clientas() {
  const clientas = useStore((s) => s.clientas)
  const citas = useCitasVisibles()
  const { todos } = useAvisos()
  const [q, setQ] = useState('')
  const [orden, setOrden] = useState<Orden>('reciente')

  const filas = useMemo(() => {
    const ahora = new Date()
    return clientas
      .map((c) => {
        const suyas = citas.filter((x) => x.clientaId === c.id)
        const hechas = suyas.filter((x) => x.estado === 'completada')
        const ultima = hechas.map((x) => x.inicio).sort().at(-1)
        const proxima = suyas
          .filter((x) => new Date(x.inicio) > ahora && x.estado !== 'cancelada')
          .map((x) => x.inicio)
          .sort()[0]
        return {
          c,
          visitas: hechas.length,
          gasto: hechas.reduce((a, x) => a + x.total, 0),
          ultima,
          proxima,
          aviso: todos.find((a) => a.clienta.id === c.id && (a.tipo === 'relleno' || a.tipo === 'inactiva')),
          tiene: suyas.length > 0,
        }
      })
      .filter((x) => x.tiene || !x.c.demo)
      .filter((x) => x.c.nombre.toLowerCase().includes(q.toLowerCase()) || x.c.telefono.includes(q))
      .sort((a, b) =>
        orden === 'gasto' ? b.gasto - a.gasto : orden === 'nombre' ? a.c.nombre.localeCompare(b.c.nombre) : (b.ultima ?? '').localeCompare(a.ultima ?? ''),
      )
  }, [clientas, citas, todos, q, orden])

  return (
    <div>
      <Encabezado titulo="Clientas" sub={`${filas.length} en tu lista`} />
      <div className="tarjeta mb-3 flex items-center gap-2 px-3">
        <Icono n="buscar" className="size-4 text-stone-400" />
        <input className="w-full py-2.5 text-sm outline-none" placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="mb-3 flex gap-2">
        {(
          [
            ['reciente', 'Recientes'],
            ['gasto', 'Más fieles'],
            ['nombre', 'A–Z'],
          ] as const
        ).map(([k, l]) => (
          <button key={k} onClick={() => setOrden(k)} className={orden === k ? 'chip-on' : 'chip-off'}>
            {l}
          </button>
        ))}
      </div>
      <div className="tarjeta divide-y divide-stone-100">
        {filas.map(({ c, visitas, gasto, ultima, proxima, aviso }) => (
          <Link key={c.id} to={`/app/clientas/${c.id}`} className="flex items-center gap-3 px-3 py-3 hover:bg-stone-50">
            <Avatar nombre={c.nombre} />
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{c.nombre}</div>
              <div className="truncate text-xs text-stone-500">
                {proxima
                  ? `Próxima: ${f(proxima, "EEE d 'de' MMM")}`
                  : ultima
                    ? `Última visita hace ${differenceInCalendarDays(new Date(), new Date(ultima))} días`
                    : 'Sin visitas aún'}
              </div>
              {aviso && (
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${aviso.tipo === 'relleno' ? 'bg-marca-suave text-marca-oscura' : 'bg-amber-50 text-amber-800'}`}>
                  {aviso.tipo === 'relleno' ? '💅 Toca relleno' : '🥺 Inactiva'}
                </span>
              )}
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold">{dinero(gasto)}</div>
              <div className="text-[11px] text-stone-400">{visitas} visitas</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

import { useState, type ChangeEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { addDays, differenceInCalendarDays } from 'date-fns'
import { useCitasVisibles, useStore } from '../store/useStore'
import { useLookup } from '../lib/hooks'
import { dinero, f, telefonoBonito } from '../lib/format'
import { linkClienta } from '../lib/whatsapp'
import { DISENOS } from '../data/seed'
import { Avatar, DisenoTile, Encabezado, Hoja, Stat, Vacio, comprimirImagen } from '../components/ui'
import { CitaFila } from './Hoy'
import Icono, { IconoWhatsApp } from '../components/Icono'

const FORMAS = ['Almendra', 'Cuadrada', 'Coffin', 'Ovalada', 'Stiletto', 'Squoval']
const LARGOS = ['Corto', 'Medio', 'Largo', 'Extra largo']

export default function ClientaDetalle() {
  const { id } = useParams()
  const cl = useStore((s) => s.clientas.find((c) => c.id === id))
  const update = useStore((s) => s.updateClienta)
  const citas = useCitasVisibles()
  const L = useLookup()
  const [editando, setEditando] = useState(false)
  const [eligiendo, setEligiendo] = useState(false)
  const [foto, setFoto] = useState<string | null>(null)
  if (!cl) return <Vacio>Clienta no encontrada.</Vacio>

  const suyas = citas.filter((c) => c.clientaId === cl.id).sort((a, b) => b.inicio.localeCompare(a.inicio))
  const hechas = suyas.filter((c) => c.estado === 'completada')
  const noShows = suyas.filter((c) => c.estado === 'no_llego').length
  const gasto = hechas.reduce((a, c) => a + c.total, 0)
  const ultima = hechas[0]
  const conRelleno = ultima?.servicioIds.map(L.servicio).find((s) => s?.rellenoDias)
  const rellenoEl = ultima && conRelleno ? addDays(new Date(ultima.inicio), conRelleno.rellenoDias!) : null
  const diasRelleno = rellenoEl ? differenceInCalendarDays(rellenoEl, new Date()) : null

  const subir = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await comprimirImagen(file)
    update(cl.id, { fotos: [url, ...cl.fotos].slice(0, 8) })
  }

  return (
    <div>
      <Encabezado
        titulo={cl.nombre}
        atras
        accion={
          <button onClick={() => setEditando(true)} className="rounded-full p-2 hover:bg-stone-200/60" aria-label="Editar ficha">
            <Icono n="lapiz" />
          </button>
        }
      />
      <div className="mb-4 flex items-center gap-3">
        <Avatar nombre={cl.nombre} size="size-14" />
        <div className="flex-1 text-sm text-stone-500">
          <div>{cl.demo ? 'Teléfono oculto (ejemplo)' : telefonoBonito(cl.telefono)}</div>
          <div>Clienta desde {f(cl.creada, "MMMM yyyy")}</div>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <a href={linkClienta(cl, `Hola ${cl.nombre.split(' ')[0]}! `)} target="_blank" rel="noreferrer" className="boton-wa">
          <IconoWhatsApp className="size-4" /> WhatsApp
        </a>
        <Link to={`/app/nueva?c=${cl.id}`} className="boton-primario">
          <Icono n="agenda" className="size-4" /> Agendar
        </Link>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <Stat label="Visitas" valor={String(hechas.length)} />
        <Stat label="Ha gastado" valor={dinero(gasto)} />
        <Stat label="No llegó" valor={String(noShows)} tono={noShows ? 'mal' : undefined} />
      </div>

      {rellenoEl && diasRelleno !== null && (
        <div className={`mb-4 rounded-2xl p-3 text-sm ring-1 ${diasRelleno <= 2 ? 'bg-marca-suave text-marca-oscura ring-marca/20' : 'bg-white ring-stone-200'}`}>
          💅 <b>Relleno sugerido:</b> {f(rellenoEl, "EEEE d 'de' MMMM")}{' '}
          {diasRelleno < 0 ? `(hace ${-diasRelleno} días)` : diasRelleno === 0 ? '(hoy)' : `(en ${diasRelleno} días)`}
        </div>
      )}

      <section className="tarjeta mb-4 p-4">
        <h2 className="mb-3 text-sm font-semibold">Ficha</h2>
        {cl.alergias && <div className="mb-3 rounded-xl bg-rose-50 p-2.5 text-sm text-rose-800">⚠ {cl.alergias}</div>}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-xs text-stone-500">Forma</div>
            <div className="font-medium">{cl.forma || '—'}</div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Largo</div>
            <div className="font-medium">{cl.largo || '—'}</div>
          </div>
        </div>
        {cl.notas && <p className="mt-3 text-sm text-stone-600">📝 {cl.notas}</p>}
      </section>

      <section className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Diseños y fotos</h2>
          <div className="flex gap-3 text-sm font-semibold text-marca">
            <button onClick={() => setEligiendo(true)}>+ Diseño</button>
            <label className="cursor-pointer">
              + Foto
              <input type="file" accept="image/*" className="hidden" onChange={subir} />
            </label>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {cl.fotos.map((src, i) => (
            <button key={i} onClick={() => setFoto(src)} className="aspect-square overflow-hidden rounded-2xl ring-1 ring-stone-200">
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
          {cl.disenos.map((d) => (
            <DisenoTile key={d} id={d} />
          ))}
        </div>
        {!cl.fotos.length && !cl.disenos.length && <Vacio>Guarda fotos de sus uñas para recordar qué le hiciste.</Vacio>}
      </section>

      <section className="mb-4">
        <h2 className="mb-2 text-sm font-semibold">Historial</h2>
        <div className="space-y-2">
          {suyas.slice(0, 12).map((c) => (
            <CitaFila key={c.id} c={c} conFecha />
          ))}
          {!suyas.length && <Vacio>Todavía no tiene citas.</Vacio>}
        </div>
      </section>

      <Hoja abierta={editando} onCerrar={() => setEditando(false)} titulo="Editar ficha">
        <FormFicha
          inicial={cl}
          onGuardar={(c) => {
            update(cl.id, c)
            setEditando(false)
          }}
        />
      </Hoja>

      <Hoja abierta={eligiendo} onCerrar={() => setEligiendo(false)} titulo="Diseños que le gustan">
        <div className="grid grid-cols-3 gap-2">
          {DISENOS.map((d) => (
            <DisenoTile
              key={d.id}
              id={d.id}
              activo={cl.disenos.includes(d.id)}
              onClick={() => update(cl.id, { disenos: cl.disenos.includes(d.id) ? cl.disenos.filter((x) => x !== d.id) : [...cl.disenos, d.id] })}
            />
          ))}
        </div>
      </Hoja>

      {foto && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={() => setFoto(null)}>
          <img src={foto} alt="" className="max-h-full max-w-full rounded-2xl" />
          <button
            className="boton-secundario absolute bottom-8"
            onClick={(e) => {
              e.stopPropagation()
              update(cl.id, { fotos: cl.fotos.filter((x) => x !== foto) })
              setFoto(null)
            }}
          >
            <Icono n="basura" className="size-4" /> Borrar foto
          </button>
        </div>
      )}
    </div>
  )
}

function FormFicha({ inicial, onGuardar }: { inicial: { nombre: string; telefono: string; alergias?: string; forma?: string; largo?: string; notas?: string; demo?: boolean }; onGuardar: (c: typeof inicial) => void }) {
  const [v, setV] = useState(inicial)
  return (
    <div className="space-y-3">
      <div>
        <label className="etiqueta">Nombre</label>
        <input className="campo" value={v.nombre} onChange={(e) => setV({ ...v, nombre: e.target.value })} />
      </div>
      <div>
        <label className="etiqueta">WhatsApp</label>
        <input
          className="campo"
          inputMode="tel"
          value={v.demo ? '' : v.telefono}
          placeholder={v.demo ? 'Pon tu número para probar los mensajes' : ''}
          onChange={(e) => setV({ ...v, telefono: e.target.value.replace(/\D/g, ''), demo: false })}
        />
      </div>
      <div>
        <label className="etiqueta">Alergias o cuidados</label>
        <input className="campo" value={v.alergias ?? ''} onChange={(e) => setV({ ...v, alergias: e.target.value || undefined })} />
      </div>
      <div>
        <label className="etiqueta">Forma</label>
        <div className="flex flex-wrap gap-2">
          {FORMAS.map((x) => (
            <button key={x} type="button" onClick={() => setV({ ...v, forma: x })} className={v.forma === x ? 'chip-on' : 'chip-off'}>
              {x}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="etiqueta">Largo</label>
        <div className="flex flex-wrap gap-2">
          {LARGOS.map((x) => (
            <button key={x} type="button" onClick={() => setV({ ...v, largo: x })} className={v.largo === x ? 'chip-on' : 'chip-off'}>
              {x}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="etiqueta">Notas</label>
        <textarea className="campo" rows={3} value={v.notas ?? ''} onChange={(e) => setV({ ...v, notas: e.target.value || undefined })} />
      </div>
      <button className="boton-primario w-full py-3" onClick={() => onGuardar(v)}>
        Guardar
      </button>
    </div>
  )
}

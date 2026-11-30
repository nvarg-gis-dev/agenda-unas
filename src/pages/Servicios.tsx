import { useState } from 'react'
import { useStore, uid } from '../store/useStore'
import { dinero, duracion } from '../lib/format'
import { Encabezado, Hoja } from '../components/ui'
import Icono from '../components/Icono'
import type { Servicio } from '../types'

const VACIO: Servicio = { id: '', nombre: '', categoria: 'Manos', precio: 20, duracionMin: 60, abono: 5 }

export default function Servicios() {
  const servicios = useStore((s) => s.servicios)
  const guardar = useStore((s) => s.saveServicio)
  const borrar = useStore((s) => s.deleteServicio)
  const [edit, setEdit] = useState<Servicio | null>(null)

  return (
    <div>
      <Encabezado
        titulo="Servicios y precios"
        sub="Lo que ven tus clientas en tu link"
        atras
        accion={
          <button className="boton-primario px-3" onClick={() => setEdit({ ...VACIO, id: uid() })}>
            <Icono n="mas" className="size-4" /> Nuevo
          </button>
        }
      />
      {(['Manos', 'Pies', 'Extras'] as const).map((cat) => (
        <section key={cat} className="mb-4">
          <h2 className="mb-2 text-sm font-semibold text-stone-500">{cat}</h2>
          <div className="tarjeta divide-y divide-stone-100">
            {servicios
              .filter((s) => s.categoria === cat)
              .map((s) => (
                <button key={s.id} onClick={() => setEdit(s)} className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-stone-50">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{s.nombre}</div>
                    <div className="text-xs text-stone-500">
                      {duracion(s.duracionMin)}
                      {s.abono > 0 && ` · abono ${dinero(s.abono)}`}
                      {s.rellenoDias && ` · vuelve en ${s.rellenoDias} días`}
                    </div>
                  </div>
                  <div className="font-semibold">{dinero(s.precio)}</div>
                </button>
              ))}
          </div>
        </section>
      ))}

      <Hoja abierta={!!edit} onCerrar={() => setEdit(null)} titulo={edit?.nombre || 'Nuevo servicio'}>
        {edit && (
          <div className="space-y-3">
            <div>
              <label className="etiqueta">Nombre</label>
              <input className="campo" value={edit.nombre} onChange={(e) => setEdit({ ...edit, nombre: e.target.value })} />
            </div>
            <div>
              <label className="etiqueta">Categoría</label>
              <div className="flex gap-2">
                {(['Manos', 'Pies', 'Extras'] as const).map((c) => (
                  <button key={c} onClick={() => setEdit({ ...edit, categoria: c })} className={edit.categoria === c ? 'chip-on' : 'chip-off'}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Num label="Precio ($)" v={edit.precio} on={(precio) => setEdit({ ...edit, precio })} />
              <Num label="Abono ($)" v={edit.abono} on={(abono) => setEdit({ ...edit, abono })} />
              <Num label="Duración (min)" v={edit.duracionMin} paso={15} on={(duracionMin) => setEdit({ ...edit, duracionMin })} />
              <Num label="Vuelve en (días)" v={edit.rellenoDias ?? 0} on={(d) => setEdit({ ...edit, rellenoDias: d || undefined })} />
            </div>
            <p className="text-xs text-stone-500">"Vuelve en" sirve para avisarte cuándo escribirle a la clienta para su relleno. Déjalo en 0 si no aplica.</p>
            <button
              className="boton-primario w-full py-3"
              disabled={!edit.nombre.trim()}
              onClick={() => {
                guardar(edit)
                setEdit(null)
              }}
            >
              Guardar
            </button>
            {servicios.some((s) => s.id === edit.id) && (
              <button
                className="boton w-full text-rose-700"
                onClick={() => {
                  borrar(edit.id)
                  setEdit(null)
                }}
              >
                Eliminar servicio
              </button>
            )}
          </div>
        )}
      </Hoja>
    </div>
  )
}

function Num({ label, v, on, paso = 1 }: { label: string; v: number; on: (n: number) => void; paso?: number }) {
  return (
    <div>
      <label className="etiqueta">{label}</label>
      <input className="campo" type="number" inputMode="decimal" min={0} step={paso} value={v} onChange={(e) => on(Number(e.target.value) || 0)} />
    </div>
  )
}

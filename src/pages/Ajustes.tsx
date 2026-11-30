import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { linkReserva } from '../lib/whatsapp'
import { MARCA, PRECIO_MENSUAL } from '../config'
import { Encabezado } from '../components/ui'
import Icono from '../components/Icono'
import type { Plantillas } from '../types'

const DIAS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']
const NOMBRES_PLANTILLA: Record<keyof Plantillas, string> = {
  confirmacion: 'Confirmar cita',
  abono: 'Pedir abono',
  relleno: 'Recordar relleno',
  inactiva: 'Clienta inactiva',
}

export default function Ajustes() {
  const a = useStore((s) => s.ajustes)
  const set = useStore((s) => s.setAjustes)
  const staff = useStore((s) => s.staff)
  const updateStaff = useStore((s) => s.updateStaff)
  const reiniciar = useStore((s) => s.reiniciar)
  const salir = useStore((s) => s.salir)
  const nav = useNavigate()
  const [copiado, setCopiado] = useState(false)
  const link = linkReserva(a.slug)

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1500)
    } catch {
      /* sin permiso de portapapeles */
    }
  }

  return (
    <div className="space-y-5 pb-6">
      <Encabezado titulo="Ajustes" />

      <section className="tarjeta p-4">
        <label className="etiqueta">¿Cómo trabajas?</label>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['independiente', '💅 Independiente', 'Trabajo sola, en casa o a domicilio'],
              ['salon', '🏠 Salón', 'Tengo manicuristas trabajando conmigo'],
            ] as const
          ).map(([m, t, d]) => (
            <button
              key={m}
              onClick={() => set({ modo: m })}
              className={`rounded-2xl p-3 text-left ring-1 transition ${a.modo === m ? 'bg-marca-suave ring-2 ring-marca' : 'bg-white ring-stone-200'}`}
            >
              <div className="font-semibold">{t}</div>
              <div className="mt-0.5 text-xs text-stone-500">{d}</div>
            </button>
          ))}
        </div>
        {a.modo === 'salon' && (
          <div className="mt-4">
            <label className="etiqueta">Equipo y comisión</label>
            <div className="space-y-2">
              {staff.map((s, i) => (
                <div key={s.id} className="flex items-center gap-2">
                  <span className="size-3 shrink-0 rounded-full" style={{ background: s.color }} />
                  <input className="campo flex-1" value={s.nombre} onChange={(e) => updateStaff(s.id, { nombre: e.target.value })} />
                  {i === 0 ? (
                    <span className="w-24 text-center text-xs text-stone-500">Dueña</span>
                  ) : (
                    <div className="flex w-24 items-center gap-1">
                      <input
                        className="campo text-right"
                        type="number"
                        min={0}
                        max={100}
                        value={Math.round(s.comision * 100)}
                        onChange={(e) => updateStaff(s.id, { comision: Math.min(100, Number(e.target.value)) / 100 })}
                      />
                      <span className="text-sm text-stone-500">%</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="tarjeta p-4">
        <label className="etiqueta">Tu link de reservas</label>
        <p className="mb-2 text-xs text-stone-500">Ponlo en la bio de Instagram y en tu estado de WhatsApp. Tus clientas ven precios y horarios libres, y reservan solas.</p>
        <div className="mb-2 flex items-center gap-1 rounded-xl bg-stone-100 px-3 py-2 text-xs break-all text-stone-600">{link}</div>
        <div className="grid grid-cols-2 gap-2">
          <button className="boton-secundario" onClick={copiar}>
            <Icono n="copiar" className="size-4" /> {copiado ? '¡Copiado!' : 'Copiar'}
          </button>
          <Link to={`/r/${a.slug}`} className="boton-primario">
            <Icono n="ojo" className="size-4" /> Ver página
          </Link>
        </div>
      </section>

      <section className="tarjeta space-y-3 p-4">
        <Campo label="Nombre del negocio" v={a.negocio} on={(negocio) => set({ negocio })} />
        <Campo label="Tu nombre" v={a.duena} on={(duena) => set({ duena })} />
        <Campo label="Zona" v={a.zona} on={(zona) => set({ zona })} />
        <Campo label="Instagram" v={a.instagram} on={(instagram) => set({ instagram })} />
        <Campo label="Número de Yappy (para abonos)" v={a.yappy} on={(yappy) => set({ yappy })} />
        <Campo
          label="Tu WhatsApp"
          v={a.telefono}
          placeholder="Para que las clientas te escriban desde tu link"
          on={(telefono) => set({ telefono: telefono.replace(/\D/g, '') })}
        />
      </section>

      <section className="tarjeta p-4">
        <label className="etiqueta">Horario</label>
        <div className="mb-3 flex gap-1.5">
          {DIAS.map((d, i) => {
            const on = a.dias.includes(i)
            return (
              <button
                key={i}
                onClick={() => set({ dias: on ? a.dias.filter((x) => x !== i) : [...a.dias, i].sort() })}
                className={`size-10 rounded-full text-sm font-semibold ${on ? 'bg-marca text-white' : 'bg-white text-stone-500 ring-1 ring-stone-300'}`}
              >
                {d}
              </button>
            )
          })}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="etiqueta">Abro</label>
            <input type="time" className="campo" value={a.apertura} onChange={(e) => set({ apertura: e.target.value })} />
          </div>
          <div>
            <label className="etiqueta">Cierro</label>
            <input type="time" className="campo" value={a.cierre} onChange={(e) => set({ cierre: e.target.value })} />
          </div>
        </div>
      </section>

      <Link to="/app/servicios" className="tarjeta flex items-center gap-3 p-4">
        <Icono n="tienda" />
        <div className="flex-1">
          <div className="font-semibold">Servicios y precios</div>
          <div className="text-xs text-stone-500">Duración, abono y cada cuánto vuelven</div>
        </div>
        <Icono n="derecha" className="size-4 text-stone-400" />
      </Link>

      <section className="tarjeta p-4">
        <label className="etiqueta">Mensajes de WhatsApp</label>
        <p className="mb-3 text-xs text-stone-500">
          Puedes usar: {'{nombre} {fecha} {hora} {servicio} {abono} {yappy} {negocio} {dias} {sugerencia} {link}'}
        </p>
        <div className="space-y-3">
          {(Object.keys(NOMBRES_PLANTILLA) as (keyof Plantillas)[]).map((k) => (
            <div key={k}>
              <div className="mb-1 text-sm font-medium">{NOMBRES_PLANTILLA[k]}</div>
              <textarea className="campo" rows={3} value={a.plantillas[k]} onChange={(e) => set({ plantillas: { ...a.plantillas, [k]: e.target.value } })} />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-marca-suave p-4 text-sm text-marca-oscura">
        <div className="font-semibold">{MARCA} Pro · ${PRECIO_MENSUAL}/mes (precio por definir)</div>
        <p className="mt-1 text-xs">Esto es un demo. Todo se guarda solo en este teléfono.</p>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <button
          className="boton-secundario"
          onClick={() => {
            if (confirm('¿Volver a los datos de ejemplo? Se borra lo que agregaste.')) reiniciar()
          }}
        >
          Reiniciar demo
        </button>
        <button
          className="boton-secundario"
          onClick={() => {
            salir()
            nav('/')
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}

function Campo({ label, v, on, placeholder }: { label: string; v: string; on: (s: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="etiqueta">{label}</label>
      <input className="campo" value={v} placeholder={placeholder} onChange={(e) => on(e.target.value)} />
    </div>
  )
}

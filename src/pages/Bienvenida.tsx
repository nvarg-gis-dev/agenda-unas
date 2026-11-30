import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { ESLOGAN, MARCA, PRECIO_MENSUAL } from '../config'
import { Una } from '../components/ui'
import type { Modo } from '../types'

const BENEFICIOS = [
  ['📅', 'Agenda que calcula sola', 'Cada servicio bloquea su tiempo. Un set de acrílico no se te cruza con otra cita.'],
  ['🔗', 'Link de reservas para tu Instagram', 'Tus clientas ven precios y horarios libres y reservan solas. Ya no respondes 50 veces "¿precio?".'],
  ['💵', 'Abono por Yappy', 'Nadie separa cita sin abono. Si no llega, el abono cubre parte de tu tiempo.'],
  ['💬', 'Recordatorios por WhatsApp', 'La app te arma los mensajes: confirmar mañana, "te toca relleno", "hace tiempo no vienes".'],
  ['💅', 'Ficha de cada clienta', 'Alergias, forma, largo, fotos de sus diseños y todo lo que ha gastado.'],
  ['📊', 'Cuánto ganaste de verdad', 'Ingresos, gastos de material y, si tienes salón, la comisión de cada manicurista.'],
]

export default function Bienvenida() {
  const entrar = useStore((s) => s.entrar)
  const setAjustes = useStore((s) => s.setAjustes)
  const slug = useStore((s) => s.ajustes.slug)
  const nav = useNavigate()
  const ir = (modo: Modo) => {
    setAjustes({ modo })
    entrar()
    nav('/app/hoy')
  }

  return (
    <div className="mx-auto min-h-dvh max-w-lg px-5 pt-10 pb-12">
      <div className="mb-6 flex items-end justify-center gap-2">
        {['d3', 'd1', 'd5', 'd7', 'd8'].map((d, i) => (
          <Una key={d} id={d} className={['h-14 w-9', 'h-20 w-12', 'h-24 w-14', 'h-20 w-12', 'h-14 w-9'][i]} />
        ))}
      </div>
      <h1 className="text-center text-4xl font-bold tracking-tight">{MARCA}</h1>
      <p className="mx-auto mt-2 max-w-xs text-center text-stone-600">{ESLOGAN}</p>
      <p className="mt-1 text-center text-xs text-stone-400">Hecho para manicuristas en Panamá 🇵🇦</p>

      <div className="mt-8 space-y-2.5">
        <div className="text-center text-sm font-semibold text-stone-500">Prueba el demo · ¿cómo trabajas?</div>
        <button onClick={() => ir('independiente')} className="boton-primario w-full py-3.5 text-base">
          💅 Soy independiente
        </button>
        <button onClick={() => ir('salon')} className="boton-secundario w-full py-3.5 text-base">
          🏠 Tengo un salón
        </button>
        <Link to={`/r/${slug}`} className="block pt-1 text-center text-sm font-semibold text-marca underline underline-offset-4">
          Ver lo que ve la clienta →
        </Link>
      </div>

      <div className="mt-10 space-y-3">
        {BENEFICIOS.map(([e, t, d]) => (
          <div key={t} className="tarjeta flex gap-3 p-4">
            <div className="text-2xl">{e}</div>
            <div>
              <div className="font-semibold">{t}</div>
              <div className="text-sm text-stone-600">{d}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-3xl bg-tinta p-6 text-center text-white">
        <div className="text-sm text-white/70">Menos de lo que cobras por un relleno</div>
        <div className="mt-1 text-4xl font-bold">
          ${PRECIO_MENSUAL}
          <span className="text-lg font-medium text-white/70">/mes</span>
        </div>
        <div className="mt-2 text-sm text-white/70">Funciona en tu celular, sin descargar nada de la tienda.</div>
      </div>
      <p className="mt-6 text-center text-xs text-stone-400">Demo · los datos son de ejemplo y se guardan solo en este dispositivo</p>
    </div>
  )
}

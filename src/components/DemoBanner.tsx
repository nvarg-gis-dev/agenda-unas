import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../store/useStore'

/** Barra para saltar entre la vista de la manicurista y la de la clienta durante la demo */
export function DemoBanner() {
  const slug = useStore((s) => s.ajustes.slug)
  const sesion = useStore((s) => s.sesion)
  const { pathname } = useLocation()
  const enReserva = pathname.startsWith('/r/')
  return (
    <div className="flex items-center justify-between gap-2 bg-tinta px-4 py-1.5 text-[11px] text-white/80">
      <span>✨ Demo con datos de ejemplo</span>
      {enReserva ? (
        <Link to={sesion ? '/app/hoy' : '/'} className="font-semibold text-white underline underline-offset-2">
          Ver panel de la manicurista →
        </Link>
      ) : (
        <Link to={`/r/${slug}`} className="font-semibold text-white underline underline-offset-2">
          Ver como clienta →
        </Link>
      )}
    </div>
  )
}

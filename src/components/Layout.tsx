import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useStore } from '../store/useStore'
import { useAvisos } from '../lib/hooks'
import Icono from './Icono'
import { DemoBanner } from './DemoBanner'

const TABS = [
  { to: '/app/hoy', label: 'Agenda', icono: 'agenda' },
  { to: '/app/clientas', label: 'Clientas', icono: 'clientas' },
  { to: '/app/avisos', label: 'Avisos', icono: 'avisos' },
  { to: '/app/finanzas', label: 'Finanzas', icono: 'finanzas' },
  { to: '/app/ajustes', label: 'Ajustes', icono: 'ajustes' },
]

export default function Layout() {
  const { pendientes } = useAvisos()
  const negocio = useStore((s) => s.ajustes.negocio)
  const modo = useStore((s) => s.ajustes.modo)
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="mx-auto min-h-dvh max-w-lg pb-24">
      <DemoBanner />
      <header className="flex items-center justify-between px-4 pt-3 pb-1">
        <div className="text-sm font-semibold text-marca">{negocio}</div>
        <span className="rounded-full bg-marca-suave px-2.5 py-0.5 text-[11px] font-semibold text-marca-oscura">
          {modo === 'salon' ? 'Modo salón' : 'Modo independiente'}
        </span>
      </header>
      <main className="px-4 pt-2">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-lg">
          {TABS.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) =>
                `relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${isActive ? 'text-marca' : 'text-stone-500'}`
              }
            >
              <Icono n={t.icono} className="size-6" />
              {t.label}
              {t.icono === 'avisos' && pendientes.length > 0 && (
                <span className="absolute top-1.5 left-1/2 ml-2 grid min-w-4.5 place-items-center rounded-full bg-marca px-1 text-[10px] font-bold text-white">
                  {pendientes.length}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

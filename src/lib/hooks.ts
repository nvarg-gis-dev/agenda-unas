import { useMemo } from 'react'
import { format } from 'date-fns'
import { useCitasVisibles, useStore } from '../store/useStore'
import { generarAvisos } from './avisos'

export const hoyClave = () => format(new Date(), 'yyyy-MM-dd')

export function useAvisos() {
  const citas = useCitasVisibles()
  const clientas = useStore((s) => s.clientas)
  const servicios = useStore((s) => s.servicios)
  const ajustes = useStore((s) => s.ajustes)
  const staffId = useStore((s) => s.staff[0].id)
  const hechos = useStore((s) => s.avisosHechos)
  const todos = useMemo(
    () => generarAvisos(citas, clientas, servicios, ajustes, staffId),
    [citas, clientas, servicios, ajustes, staffId],
  )
  const hoy = hoyClave()
  const pendientes = todos.filter((a) => hechos[a.id] !== hoy)
  return { todos, pendientes, hechos, hoy }
}

export function useLookup() {
  const clientas = useStore((s) => s.clientas)
  const servicios = useStore((s) => s.servicios)
  const staff = useStore((s) => s.staff)
  return useMemo(
    () => ({
      clienta: (id: string) => clientas.find((c) => c.id === id),
      servicio: (id: string) => servicios.find((s) => s.id === id),
      staff: (id: string) => staff.find((s) => s.id === id),
      nombresServicios: (ids: string[]) => ids.map((id) => servicios.find((s) => s.id === id)?.nombre ?? 'Servicio').join(' + '),
    }),
    [clientas, servicios, staff],
  )
}

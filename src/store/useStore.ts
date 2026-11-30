import { addDays, differenceInCalendarDays } from 'date-fns'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AJUSTES, SERVICIOS, STAFF, crearSeed } from '../data/seed'
import type { Ajustes, Cita, Clienta, Estado, Gasto, Servicio, Staff } from '../types'

export const uid = () => Math.random().toString(36).slice(2, 10)

interface Datos {
  sesion: boolean
  ajustes: Ajustes
  staff: Staff[]
  servicios: Servicio[]
  clientas: Clienta[]
  citas: Cita[]
  gastos: Gasto[]
  avisosHechos: Record<string, string> // id de aviso -> fecha (yyyy-MM-dd) en que se envió
  sembrado: string // fecha en que se crearon los datos demo
}

interface Acciones {
  entrar: () => void
  salir: () => void
  setAjustes: (a: Partial<Ajustes>) => void
  addCita: (c: Omit<Cita, 'id'>) => Cita
  updateCita: (id: string, c: Partial<Cita>) => void
  setEstado: (id: string, estado: Estado) => void
  addClienta: (c: Omit<Clienta, 'id' | 'creada' | 'disenos' | 'fotos'> & Partial<Clienta>) => Clienta
  updateClienta: (id: string, c: Partial<Clienta>) => void
  saveServicio: (s: Servicio) => void
  deleteServicio: (id: string) => void
  updateStaff: (id: string, s: Partial<Staff>) => void
  addGasto: (g: Omit<Gasto, 'id'>) => void
  deleteGasto: (id: string) => void
  marcarAviso: (id: string, fecha: string) => void
  reiniciar: () => void
}

function datosIniciales(): Datos {
  const { clientas, citas, gastos } = crearSeed()
  return {
    sesion: false,
    ajustes: structuredClone(AJUSTES),
    staff: structuredClone(STAFF),
    servicios: structuredClone(SERVICIOS),
    clientas,
    citas,
    gastos,
    avisosHechos: {},
    sembrado: new Date().toDateString(),
  }
}

export const useStore = create<Datos & Acciones>()(
  persist(
    (set) => ({
      ...datosIniciales(),
      entrar: () => set({ sesion: true }),
      salir: () => set({ sesion: false }),
      setAjustes: (a) => set((s) => ({ ajustes: { ...s.ajustes, ...a } })),
      addCita: (c) => {
        const cita = { ...c, id: uid() }
        set((s) => ({ citas: [...s.citas, cita] }))
        return cita
      },
      updateCita: (id, c) => set((s) => ({ citas: s.citas.map((x) => (x.id === id ? { ...x, ...c } : x)) })),
      setEstado: (id, estado) =>
        set((s) => ({
          citas: s.citas.map((x) =>
            x.id === id
              ? { ...x, estado, abonoPagado: estado === 'confirmada' || estado === 'completada' ? true : x.abonoPagado }
              : x,
          ),
        })),
      addClienta: (c) => {
        const clienta: Clienta = { disenos: [], fotos: [], ...c, id: uid(), creada: new Date().toISOString() }
        set((s) => ({ clientas: [...s.clientas, clienta] }))
        return clienta
      },
      updateClienta: (id, c) => set((s) => ({ clientas: s.clientas.map((x) => (x.id === id ? { ...x, ...c } : x)) })),
      saveServicio: (sv) =>
        set((s) => ({
          servicios: s.servicios.some((x) => x.id === sv.id)
            ? s.servicios.map((x) => (x.id === sv.id ? sv : x))
            : [...s.servicios, sv],
        })),
      deleteServicio: (id) => set((s) => ({ servicios: s.servicios.filter((x) => x.id !== id) })),
      updateStaff: (id, st) => set((s) => ({ staff: s.staff.map((x) => (x.id === id ? { ...x, ...st } : x)) })),
      addGasto: (g) => set((s) => ({ gastos: [...s.gastos, { ...g, id: uid() }] })),
      deleteGasto: (id) => set((s) => ({ gastos: s.gastos.filter((x) => x.id !== id) })),
      marcarAviso: (id, fecha) => set((s) => ({ avisosHechos: { ...s.avisosHechos, [id]: fecha } })),
      reiniciar: () => set((s) => ({ ...datosIniciales(), sesion: s.sesion })),
    }),
    {
      name: 'agenda-unas-demo',
      version: 1,
      // Si el demo se abre otro día, movemos todas las fechas para que "hoy" siempre tenga citas
      // (se conserva lo que la persona haya agregado)
      onRehydrateStorage: () => (state) => {
        if (!state) return
        const dias = differenceInCalendarDays(new Date(), new Date(state.sembrado))
        if (!dias || Number.isNaN(dias)) return
        const mover = (iso: string) => addDays(new Date(iso), dias).toISOString()
        useStore.setState({
          citas: state.citas.map((c) => ({ ...c, inicio: mover(c.inicio) })),
          gastos: state.gastos.map((g) => ({ ...g, fecha: mover(g.fecha) })),
          clientas: state.clientas.map((c) => ({ ...c, creada: mover(c.creada) })),
          avisosHechos: {},
          sembrado: new Date().toDateString(),
        })
      },
    },
  ),
)

/** Staff visible según el modo: en independiente solo la dueña */
export function useStaffVisible() {
  const modo = useStore((s) => s.ajustes.modo)
  const staff = useStore((s) => s.staff)
  return modo === 'salon' ? staff : staff.slice(0, 1)
}

/** Citas visibles según el modo */
export function useCitasVisibles() {
  const modo = useStore((s) => s.ajustes.modo)
  const citas = useStore((s) => s.citas)
  const primera = useStore((s) => s.staff[0]?.id)
  return modo === 'salon' ? citas : citas.filter((c) => c.staffId === primera)
}

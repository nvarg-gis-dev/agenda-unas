import { addMinutes, isSameDay, setHours, setMinutes, startOfDay } from 'date-fns'
import type { Ajustes, Cita, Estado } from '../types'

export const ESTADOS: Record<Estado, { label: string; clase: string; punto: string }> = {
  pendiente_abono: { label: 'Falta abono', clase: 'bg-amber-50 text-amber-800 ring-amber-200', punto: 'bg-amber-500' },
  por_verificar: { label: 'Verificar Yappy', clase: 'bg-sky-50 text-sky-800 ring-sky-200', punto: 'bg-sky-500' },
  confirmada: { label: 'Confirmada', clase: 'bg-emerald-50 text-emerald-800 ring-emerald-200', punto: 'bg-emerald-500' },
  completada: { label: 'Completada', clase: 'bg-stone-100 text-stone-600 ring-stone-200', punto: 'bg-stone-400' },
  no_llego: { label: 'No llegó', clase: 'bg-rose-50 text-rose-800 ring-rose-200', punto: 'bg-rose-500' },
  cancelada: { label: 'Cancelada', clase: 'bg-stone-50 text-stone-500 ring-stone-200 line-through', punto: 'bg-stone-300' },
}

/** Citas que ocupan espacio en la agenda */
export const ocupa = (c: Cita) => c.estado !== 'cancelada' && c.estado !== 'no_llego'

export const finDe = (c: Cita) => addMinutes(new Date(c.inicio), c.duracionMin)

export function horaEnDia(dia: Date, hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return setMinutes(setHours(startOfDay(dia), h), m)
}

export function seTraslapa(inicio: Date, min: number, citas: Cita[], staffId: string, ignorarId?: string) {
  const fin = addMinutes(inicio, min)
  return citas.find(
    (c) =>
      c.staffId === staffId &&
      c.id !== ignorarId &&
      ocupa(c) &&
      new Date(c.inicio) < fin &&
      finDe(c) > inicio,
  )
}

/** Horarios libres para un servicio de `min` minutos en un día */
export function horariosLibres(dia: Date, min: number, staffId: string, citas: Cita[], aj: Ajustes): Date[] {
  if (!aj.dias.includes(dia.getDay())) return []
  const apertura = horaEnDia(dia, aj.apertura)
  const cierre = horaEnDia(dia, aj.cierre)
  const ahora = new Date()
  const res: Date[] = []
  for (let t = apertura; addMinutes(t, min) <= cierre; t = addMinutes(t, aj.intervaloMin)) {
    if (t <= ahora) continue
    if (!seTraslapa(t, min, citas, staffId)) res.push(t)
  }
  return res
}

export const citasDelDia = (citas: Cita[], dia: Date) =>
  citas.filter((c) => isSameDay(new Date(c.inicio), dia)).sort((a, b) => a.inicio.localeCompare(b.inicio))

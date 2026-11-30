import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export const dinero = (n: number) =>
  '$' + n.toLocaleString('es-PA', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })

export const f = (d: Date | string, pat: string) => format(typeof d === 'string' ? new Date(d) : d, pat, { locale: es })

export const hora = (d: Date | string) => {
  const x = typeof d === 'string' ? new Date(d) : d
  return format(x, 'h:mm') + (x.getHours() < 12 ? ' am' : ' pm')
}

export const duracion = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`
}

export const telefonoBonito = (t: string) => (t.length === 8 ? `${t.slice(0, 4)}-${t.slice(4)}` : t)

export const iniciales = (nombre: string) =>
  nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

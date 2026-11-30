import { addDays, differenceInCalendarDays, isSameDay, startOfDay } from 'date-fns'
import type { Ajustes, Cita, Clienta, Servicio } from '../types'
import { f, hora, dinero } from './format'
import { horariosLibres } from './agenda'
import { linkClienta, linkReserva, llenar } from './whatsapp'

export type TipoAviso = 'confirmar' | 'abono' | 'relleno' | 'inactiva'

export interface Aviso {
  id: string
  tipo: TipoAviso
  clienta: Clienta
  titulo: string
  detalle: string
  link: string
  citaId?: string
}

export const TIPOS: Record<TipoAviso, { label: string; emoji: string }> = {
  abono: { label: 'Cobrar abono', emoji: '💵' },
  confirmar: { label: 'Confirmar cita de mañana', emoji: '📅' },
  relleno: { label: 'Toca relleno', emoji: '💅' },
  inactiva: { label: 'Hace tiempo no viene', emoji: '🥺' },
}

export function generarAvisos(
  citas: Cita[],
  clientas: Clienta[],
  servicios: Servicio[],
  aj: Ajustes,
  staffId: string,
): Aviso[] {
  const hoy = startOfDay(new Date())
  const manana = addDays(hoy, 1)
  const svc = (id: string) => servicios.find((s) => s.id === id)
  const cli = (id: string) => clientas.find((c) => c.id === id)
  const nombreServicios = (c: Cita) => c.servicioIds.map((id) => svc(id)?.nombre ?? '').join(' + ')
  const base = (c: Clienta) => ({ nombre: c.nombre.split(' ')[0], negocio: aj.negocio, yappy: aj.yappy })
  const avisos: Aviso[] = []

  for (const c of citas) {
    const cl = cli(c.clientaId)
    if (!cl) continue
    const ini = new Date(c.inicio)
    const vars = { ...base(cl), fecha: f(ini, "EEEE d 'de' MMMM"), hora: hora(ini), servicio: nombreServicios(c), abono: dinero(c.abono) }
    if (c.estado === 'pendiente_abono' && ini > new Date()) {
      avisos.push({
        id: `abono-${c.id}`,
        tipo: 'abono',
        clienta: cl,
        citaId: c.id,
        titulo: cl.nombre,
        detalle: `${vars.servicio} · ${f(ini, 'EEE d')} ${vars.hora} · abono ${vars.abono}`,
        link: linkClienta(cl, llenar(aj.plantillas.abono, vars)),
      })
    }
    if (isSameDay(ini, manana) && (c.estado === 'confirmada' || c.estado === 'por_verificar')) {
      avisos.push({
        id: `conf-${c.id}`,
        tipo: 'confirmar',
        clienta: cl,
        citaId: c.id,
        titulo: cl.nombre,
        detalle: `${vars.servicio} · mañana ${vars.hora}`,
        link: linkClienta(cl, llenar(aj.plantillas.confirmacion, vars)),
      })
    }
  }

  // rellenos e inactivas: miramos la última visita completada de cada clienta
  const proximoLibre = () => {
    for (let d = 1; d <= 7; d++) {
      const dia = addDays(hoy, d)
      const libres = horariosLibres(dia, 90, staffId, citas, aj)
      if (libres.length) return `${f(dia, 'EEEE')} a las ${hora(libres[0])}`
    }
    return 'esta semana'
  }
  let sugerencia: string | null = null

  for (const cl of clientas) {
    const suyas = citas.filter((c) => c.clientaId === cl.id)
    if (!suyas.length) continue
    const tieneFutura = suyas.some((c) => new Date(c.inicio) > new Date() && c.estado !== 'cancelada')
    if (tieneFutura) continue
    const completadas = suyas.filter((c) => c.estado === 'completada').sort((a, b) => b.inicio.localeCompare(a.inicio))
    const ultima = completadas[0]
    if (!ultima) continue
    const dias = differenceInCalendarDays(hoy, new Date(ultima.inicio))
    const conRelleno = ultima.servicioIds.map(svc).find((s) => s?.rellenoDias)
    if (dias > 45) {
      avisos.push({
        id: `inac-${cl.id}`,
        tipo: 'inactiva',
        clienta: cl,
        titulo: cl.nombre,
        detalle: `Última visita hace ${dias} días`,
        link: linkClienta(cl, llenar(aj.plantillas.inactiva, { ...base(cl), link: linkReserva(aj.slug) })),
      })
    } else if (conRelleno && dias >= conRelleno.rellenoDias! - 2) {
      sugerencia ??= proximoLibre()
      avisos.push({
        id: `rell-${cl.id}`,
        tipo: 'relleno',
        clienta: cl,
        titulo: cl.nombre,
        detalle: `${conRelleno.nombre} hace ${dias} días`,
        link: linkClienta(
          cl,
          llenar(aj.plantillas.relleno, { ...base(cl), dias, servicio: conRelleno.nombre.toLowerCase(), sugerencia }),
        ),
      })
    }
  }
  const orden: TipoAviso[] = ['abono', 'confirmar', 'relleno', 'inactiva']
  return avisos.sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo))
}

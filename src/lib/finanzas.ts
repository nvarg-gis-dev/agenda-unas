import type { Cita, Gasto, Servicio, Staff } from '../types'

export interface Resumen {
  ingresos: number
  citas: number
  ticket: number
  noShows: number
  perdidoNoShow: number
  abonosRetenidos: number // abonos cobrados de clientas que no llegaron
  porServicio: { nombre: string; monto: number; cantidad: number }[]
  porStaff: { staff: Staff; monto: number; citas: number; pago: number }[]
  gastos: number
  neto: number
  pagosStaff: number
}

export function resumir(
  citas: Cita[],
  gastos: Gasto[],
  servicios: Servicio[],
  staff: Staff[],
  desde: Date,
  hasta: Date,
): Resumen {
  const enRango = citas.filter((c) => {
    const d = new Date(c.inicio)
    return d >= desde && d < hasta
  })
  const hechas = enRango.filter((c) => c.estado === 'completada')
  const noShow = enRango.filter((c) => c.estado === 'no_llego')
  const ingresos = hechas.reduce((a, c) => a + c.total, 0)
  const abonosRetenidos = noShow.filter((c) => c.abonoPagado).reduce((a, c) => a + c.abono, 0)

  const mapa = new Map<string, { nombre: string; monto: number; cantidad: number }>()
  for (const c of hechas) {
    for (const id of c.servicioIds) {
      const s = servicios.find((x) => x.id === id)
      if (!s) continue
      const e = mapa.get(id) ?? { nombre: s.nombre, monto: 0, cantidad: 0 }
      e.monto += s.precio
      e.cantidad++
      mapa.set(id, e)
    }
  }
  const porStaff = staff.map((st) => {
    const suyas = hechas.filter((c) => c.staffId === st.id)
    const monto = suyas.reduce((a, c) => a + c.total, 0)
    return { staff: st, monto, citas: suyas.length, pago: monto * st.comision }
  })
  const pagosStaff = porStaff.reduce((a, s) => a + s.pago, 0)
  const g = gastos
    .filter((x) => {
      const d = new Date(x.fecha)
      return d >= desde && d < hasta
    })
    .reduce((a, x) => a + x.monto, 0)

  return {
    ingresos: ingresos + abonosRetenidos,
    citas: hechas.length,
    ticket: hechas.length ? ingresos / hechas.length : 0,
    noShows: noShow.length,
    perdidoNoShow: noShow.reduce((a, c) => a + c.total, 0) - abonosRetenidos,
    abonosRetenidos,
    porServicio: [...mapa.values()].sort((a, b) => b.monto - a.monto),
    porStaff,
    gastos: g,
    pagosStaff,
    neto: ingresos + abonosRetenidos - g - pagosStaff,
  }
}

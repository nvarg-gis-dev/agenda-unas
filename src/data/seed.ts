import { addDays, addMinutes, setHours, setMinutes, startOfDay, subDays } from 'date-fns'
import type { Ajustes, Cita, Clienta, Diseno, Estado, Gasto, Servicio, Staff } from '../types'

// RNG determinista para que el demo siempre se vea parecido
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const DISENOS: Diseno[] = [
  { id: 'd1', nombre: 'French clásico', fondo: 'linear-gradient(180deg,#f7e3dc 0 68%,#ffffff 68%)' },
  { id: 'd2', nombre: 'Baby boomer', fondo: 'linear-gradient(180deg,#f3cfc6 0%,#fbeee9 55%,#ffffff 100%)' },
  { id: 'd3', nombre: 'Chrome rosa', fondo: 'linear-gradient(135deg,#f6c6d3,#fff3f6 40%,#e79bb0 70%,#fbe1e8)' },
  { id: 'd4', nombre: 'Nude milky', fondo: 'linear-gradient(160deg,#efd9cf,#e6c9bb)' },
  { id: 'd5', nombre: 'Rojo cereza', fondo: 'linear-gradient(160deg,#a3122a,#6b0a1c)' },
  { id: 'd6', nombre: 'Ombré lila', fondo: 'linear-gradient(180deg,#f4eefc,#b79be6)' },
  { id: 'd7', nombre: 'Aura', fondo: 'radial-gradient(circle at 50% 55%,#ff7aa8 0,#ffc2d6 35%,#fbeef3 70%)' },
  { id: 'd8', nombre: 'Glitter dorado', fondo: 'radial-gradient(#d9a441 1px,transparent 1.5px) 0 0/6px 6px,linear-gradient(160deg,#f6e3b4,#d8b25e)' },
  { id: 'd9', nombre: 'Animal print', fondo: 'radial-gradient(ellipse 4px 3px at 30% 30%,#3b2a20 60%,transparent 62%) 0 0/14px 14px,radial-gradient(ellipse 3px 4px at 70% 70%,#3b2a20 60%,transparent 62%) 0 0/14px 14px,#d9b48a' },
  { id: 'd10', nombre: 'Verde matcha', fondo: 'linear-gradient(160deg,#b9cf9a,#86a46a)' },
  { id: 'd11', nombre: 'Azul cielo', fondo: 'linear-gradient(160deg,#cfe6fb,#8fbbe8)' },
  { id: 'd12', nombre: 'Negro mate', fondo: 'linear-gradient(160deg,#2b2b2e,#111113)' },
]

export const STAFF: Staff[] = [
  { id: 's1', nombre: 'Yarisel', color: '#b85c74', comision: 0 },
  { id: 's2', nombre: 'Kathia', color: '#6b7fd7', comision: 0.5 },
  { id: 's3', nombre: 'Anyelis', color: '#2f9e8f', comision: 0.45 },
]

export const SERVICIOS: Servicio[] = [
  { id: 'v1', nombre: 'Acrílico set nuevo', categoria: 'Manos', precio: 40, duracionMin: 150, abono: 10, rellenoDias: 21, descripcion: 'Incluye forma y color o French' },
  { id: 'v2', nombre: 'Relleno de acrílico', categoria: 'Manos', precio: 30, duracionMin: 105, abono: 10, rellenoDias: 21 },
  { id: 'v3', nombre: 'Polygel', categoria: 'Manos', precio: 38, duracionMin: 120, abono: 10, rellenoDias: 21 },
  { id: 'v4', nombre: 'Rubber gel / semipermanente', categoria: 'Manos', precio: 25, duracionMin: 75, abono: 5, rellenoDias: 21 },
  { id: 'v5', nombre: 'Manicure tradicional', categoria: 'Manos', precio: 12, duracionMin: 45, abono: 0 },
  { id: 'v6', nombre: 'Pedicure spa', categoria: 'Pies', precio: 25, duracionMin: 60, abono: 5, rellenoDias: 30 },
  { id: 'v7', nombre: 'Pedicure semipermanente', categoria: 'Pies', precio: 30, duracionMin: 75, abono: 5, rellenoDias: 30 },
  { id: 'v8', nombre: 'Retiro de acrílico', categoria: 'Extras', precio: 10, duracionMin: 30, abono: 0 },
  { id: 'v9', nombre: 'Arte a mano (set)', categoria: 'Extras', precio: 8, duracionMin: 20, abono: 0 },
  { id: 'v10', nombre: 'French / Baby boomer', categoria: 'Extras', precio: 5, duracionMin: 15, abono: 0 },
]

const PRIMEROS = [
  "Daniela", "Mariela", "Yaritza", "Michelle", "Itzel", "Gisela", "Lineth", "Karla", "Yineth", "Fernanda",
  "Sofía", "Nathalie", "Valeria", "Rosa", "Melissa", "Aracelly", "Paola", "Jennifer", "Kathiuska", "Yamileth",
  "Elena", "Lorena", "Anabel", "Dayana", "Grisel", "Maribel", "Vanessa", "Isis", "Marisol", "Edilma",
  "Katherine", "Zuleika", "Stephanie", "Ruth", "Yessica", "Carolina", "Iveth", "Lissette", "Nicole", "Analía",
]
const APELLIDOS = [
  "Ríos", "Pérez", "González", "Herrera", "Sánchez", "Vergara", "Batista", "Moreno", "Araúz", "Quintero",
  "De León", "Cedeño", "Pinzón", "Ortega", "Jaén", "Domínguez", "Saldaña", "Castillo", "Rodríguez", "Samaniego",
]
const NOMBRES = PRIMEROS.map((p, i) => `${p} ${APELLIDOS[(i * 7) % APELLIDOS.length]}`)
const FORMAS = ['Almendra', 'Cuadrada', 'Coffin', 'Ovalada', 'Stiletto']
const LARGOS = ['Corto', 'Medio', 'Largo']
const NOTAS = [
  'Le gusta llegar 10 min antes. Prefiere colores nude.',
  'Siempre pide diseño en el dedo anular.',
  'Sensible en cutículas, ir con cuidado.',
  'Paga siempre por Yappy.',
  'Viene con su hija a veces.',
  '',
]

export const AJUSTES: Ajustes = {
  modo: 'independiente',
  negocio: 'Coral Nails Studio',
  duena: 'Yarisel',
  slug: 'coral-nails',
  telefono: '',
  yappy: '6000-0000',
  zona: 'El Cangrejo, Ciudad de Panamá',
  instagram: '@coral.nails.demo',
  dias: [1, 2, 3, 4, 5, 6],
  apertura: '09:00',
  cierre: '19:00',
  intervaloMin: 30,
  plantillas: {
    confirmacion:
      'Hola {nombre} 💅 te recuerdo tu cita de {servicio} para {fecha} a las {hora} en {negocio}. ¿Me confirmas? 😊',
    abono:
      'Hola {nombre}! Para separar tu cita del {fecha} a las {hora} necesito un abono de {abono} por Yappy al {yappy}. Me envías el comprobante por aquí 🙏',
    relleno:
      'Hola {nombre} 💖 ya van {dias} días desde tu último {servicio}. ¿Te separo tu relleno esta semana? Tengo espacio el {sugerencia}.',
    inactiva:
      'Hola {nombre}! Hace tiempo no te veo por {negocio} 🥺 Esta semana tengo espacios, ¿te animas? Aquí puedes reservar: {link}',
  },
}

const GASTOS_BASE = [
  { concepto: 'Polvo acrílico y monómero', monto: 46 },
  { concepto: 'Geles, base y top coat', monto: 38 },
  { concepto: 'Limas, algodón y desechables', monto: 15 },
  { concepto: 'Esmaltes nuevos', monto: 22 },
]

function at(day: Date, h: number, m: number) {
  return setMinutes(setHours(startOfDay(day), h), m)
}

export function crearSeed() {
  const r = rng(20261130)
  const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)]
  const hoy = startOfDay(new Date())
  const ahora = new Date()

  const clientas: Clienta[] = NOMBRES.map((nombre, i) => ({
    id: `c${i + 1}`,
    nombre,
    telefono: `6000${String(1000 + i).slice(-4)}`,
    alergias: i % 7 === 2 ? 'Alergia leve al monómero (usar ventilación)' : undefined,
    forma: pick(FORMAS),
    largo: pick(LARGOS),
    notas: pick(NOTAS) || undefined,
    disenos: [pick(DISENOS).id, pick(DISENOS).id].filter((v, j, a) => a.indexOf(v) === j),
    fotos: [],
    creada: subDays(hoy, 120 - i * 3).toISOString(),
    demo: true,
  }))

  // clientas "activas" (las últimas 3 quedan inactivas a propósito)
  const activas = clientas.slice(0, clientas.length - 3)
  // en el futuro solo una parte ya tiene cita: al resto le toca recordatorio de relleno
  const conFutura = activas.slice(0, Math.floor(activas.length * 0.6))
  const inactivas = clientas.slice(clientas.length - 3)

  // pesos: servicios principales más frecuentes
  const principales = ['v1', 'v2', 'v2', 'v2', 'v3', 'v4', 'v4', 'v4', 'v5', 'v6', 'v6', 'v7']
  const extras = ['v8', 'v9', 'v10']
  const svc = (id: string) => SERVICIOS.find((s) => s.id === id)!

  const citas: Cita[] = []
  let n = 0
  const nueva = (c: Omit<Cita, 'id'>) => citas.push({ ...c, id: `a${++n}` })

  for (let d = -42; d <= 10; d++) {
    const dia = addDays(hoy, d)
    if (!AJUSTES.dias.includes(dia.getDay())) continue
    const usadasHoy = new Set<string>()
    for (const st of STAFF) {
      let t = at(dia, 9, 0)
      const fin = at(dia, 19, 0)
      // la dueña tiene la agenda más llena
      const ocupacion = st.id === 's1' ? 0.75 : 0.55
      // en el futuro hay menos reservado
      const factor = d > 0 ? Math.max(0.25, 1 - d * 0.09) : 1
      while (t < fin) {
        if (r() > ocupacion * factor) {
          t = addMinutes(t, 30 * (1 + Math.floor(r() * 3)))
          continue
        }
        const ids = [pick(principales)]
        if (r() < 0.3) ids.push(pick(extras))
        const dur = ids.reduce((a, id) => a + svc(id).duracionMin, 0)
        const durRedondeada = Math.ceil(dur / 30) * 30
        if (addMinutes(t, durRedondeada) > fin) break
        const total = ids.reduce((a, id) => a + svc(id).precio, 0)
        const abono = ids.reduce((a, id) => a + svc(id).abono, 0)
        let clienta = d > 0 ? pick(conFutura) : pick(activas)
        // una clienta no viene dos veces el mismo día
        for (let k = 0; k < 8 && usadasHoy.has(clienta.id); k++) clienta = d > 0 ? pick(conFutura) : pick(activas)
        usadasHoy.add(clienta.id)
        const finCita = addMinutes(t, dur)
        let estado: Estado
        let abonoPagado = true
        if (finCita <= ahora) {
          const x = r()
          estado = x < 0.9 ? 'completada' : x < 0.96 ? 'no_llego' : 'cancelada'
          if (estado === 'no_llego') abonoPagado = abono > 0 && r() < 0.5
        } else {
          const x = r()
          if (abono === 0) estado = 'confirmada'
          else if (x < 0.72) estado = 'confirmada'
          else if (x < 0.86) {
            estado = 'por_verificar'
            abonoPagado = false
          } else {
            estado = 'pendiente_abono'
            abonoPagado = false
          }
        }
        nueva({
          clientaId: clienta.id,
          staffId: st.id,
          servicioIds: ids,
          inicio: t.toISOString(),
          duracionMin: dur,
          total,
          abono,
          abonoPagado,
          estado,
          origen: r() < 0.55 ? 'link' : 'manual',
        })
        t = addMinutes(t, durRedondeada + (r() < 0.35 ? 30 : 0))
      }
    }
  }

  // visitas viejas para clientas inactivas (más de 45 días)
  inactivas.forEach((c, i) => {
    const dia = subDays(hoy, 52 + i * 9)
    nueva({
      clientaId: c.id,
      staffId: 's1',
      servicioIds: ['v1'],
      inicio: at(dia, 10 + i, 0).toISOString(),
      duracionMin: 150,
      total: 40,
      abono: 10,
      abonoPagado: true,
      estado: 'completada',
      origen: 'manual',
    })
  })

  const gastos: Gasto[] = []
  for (let w = 0; w < 7; w++) {
    const base = GASTOS_BASE[w % GASTOS_BASE.length]
    gastos.push({ id: `g${w + 1}`, fecha: subDays(hoy, w * 6 + 1).toISOString(), concepto: base.concepto, monto: base.monto })
  }
  gastos.push({ id: 'g90', fecha: subDays(hoy, hoy.getDate() - 1).toISOString(), concepto: 'Alquiler del local', monto: 300 })

  return { clientas, citas, gastos }
}

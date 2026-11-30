export type Modo = 'independiente' | 'salon'

export type Estado =
  | 'pendiente_abono' // reservó pero no ha pagado el abono
  | 'por_verificar' // dice que pagó, falta revisar el comprobante
  | 'confirmada'
  | 'completada'
  | 'no_llego'
  | 'cancelada'

export interface Staff {
  id: string
  nombre: string
  color: string
  comision: number // 0..1 lo que se lleva la manicurista
}

export interface Servicio {
  id: string
  nombre: string
  categoria: 'Manos' | 'Pies' | 'Extras'
  precio: number
  duracionMin: number
  abono: number
  rellenoDias?: number // cada cuántos días se recomienda volver
  descripcion?: string
}

export interface Diseno {
  id: string
  nombre: string
  fondo: string // CSS background
}

export interface Clienta {
  id: string
  nombre: string
  telefono: string // 8 dígitos, sin 507
  alergias?: string
  forma?: string
  largo?: string
  notas?: string
  disenos: string[] // ids de Diseno favoritos/anteriores
  fotos: string[] // dataURLs subidas
  creada: string
  demo?: boolean // clienta de ejemplo: los WhatsApp no van a su número
}

export interface Cita {
  id: string
  clientaId: string
  staffId: string
  servicioIds: string[]
  inicio: string // ISO
  duracionMin: number
  total: number
  abono: number
  abonoPagado: boolean
  estado: Estado
  origen: 'manual' | 'link'
  comprobante?: string
  notas?: string
}

export interface Gasto {
  id: string
  fecha: string
  concepto: string
  monto: number
}

export interface Plantillas {
  confirmacion: string
  abono: string
  relleno: string
  inactiva: string
}

export interface Ajustes {
  modo: Modo
  negocio: string
  duena: string
  slug: string
  telefono: string // WhatsApp del negocio
  yappy: string
  zona: string
  instagram: string
  dias: number[] // 0=domingo
  apertura: string // "09:00"
  cierre: string
  intervaloMin: number
  plantillas: Plantillas
}

import type { Clienta } from '../types'

export function llenar(plantilla: string, vars: Record<string, string | number>) {
  return plantilla.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`))
}

/**
 * Link de WhatsApp con el mensaje escrito.
 * Para clientas de ejemplo no usamos su número (podría ser de alguien real):
 * WhatsApp abre y deja escoger el contacto.
 */
export function linkWhatsApp(telefono: string | undefined, texto: string) {
  const t = encodeURIComponent(texto)
  const num = (telefono || '').replace(/\D/g, '')
  if (!num) return `https://wa.me/?text=${t}`
  return `https://wa.me/${num.length === 8 ? '507' + num : num}?text=${t}`
}

export const linkClienta = (c: Clienta, texto: string) => linkWhatsApp(c.demo ? '' : c.telefono, texto)

export function linkReserva(slug: string) {
  return `${location.origin}${location.pathname}#/r/${slug}`
}

import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { DISENOS } from '../data/seed'
import { ESTADOS } from '../lib/agenda'
import { iniciales } from '../lib/format'
import type { Estado } from '../types'
import Icono from './Icono'

export function Encabezado({ titulo, sub, atras, accion }: { titulo: string; sub?: string; atras?: boolean; accion?: ReactNode }) {
  const nav = useNavigate()
  return (
    <div className="mb-4 flex items-center gap-2">
      {atras && (
        <button onClick={() => nav(-1)} className="-ml-2 rounded-full p-2 hover:bg-stone-200/60" aria-label="Volver">
          <Icono n="atras" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-2xl font-bold tracking-tight">{titulo}</h1>
        {sub && <p className="text-sm text-stone-500">{sub}</p>}
      </div>
      {accion}
    </div>
  )
}

export function EstadoChip({ estado }: { estado: Estado }) {
  const e = ESTADOS[estado]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ${e.clase}`}>
      <span className={`size-1.5 rounded-full ${e.punto}`} />
      {e.label}
    </span>
  )
}

export function Avatar({ nombre, color = '#b85c74', size = 'size-10' }: { nombre: string; color?: string; size?: string }) {
  return (
    <div className={`${size} grid shrink-0 place-items-center rounded-full text-sm font-semibold text-white`} style={{ background: color }}>
      {iniciales(nombre)}
    </div>
  )
}

export function Una({ id, className = 'w-10 h-14' }: { id: string; className?: string }) {
  const d = DISENOS.find((x) => x.id === id)
  if (!d) return null
  return <div title={d.nombre} className={`una shadow-sm ring-1 ring-black/5 ${className}`} style={{ background: d.fondo }} />
}

export function DisenoTile({ id, onClick, activo }: { id: string; onClick?: () => void; activo?: boolean }) {
  const d = DISENOS.find((x) => x.id === id)
  if (!d) return null
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 ring-1 ${activo ? 'ring-2 ring-marca' : 'ring-stone-200/70'} ${onClick ? '' : 'cursor-default'}`}
    >
      <div className="flex items-end gap-1">
        <Una id={id} className="h-7 w-4" />
        <Una id={id} className="h-10 w-6" />
        <Una id={id} className="h-9 w-5" />
        <Una id={id} className="h-6 w-3.5" />
      </div>
      <span className="text-center text-[11px] leading-tight font-medium text-stone-600">{d.nombre}</span>
    </button>
  )
}

export function Hoja({ abierta, onCerrar, titulo, children }: { abierta: boolean; onCerrar: () => void; titulo: string; children: ReactNode }) {
  if (!abierta) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={onCerrar}>
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-crema p-5 pb-8 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{titulo}</h2>
          <button onClick={onCerrar} className="rounded-full p-1.5 hover:bg-stone-200" aria-label="Cerrar">
            <Icono n="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Vacio({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">{children}</div>
}

export function Stat({ label, valor, sub, tono }: { label: string; valor: string; sub?: string; tono?: 'bien' | 'mal' }) {
  return (
    <div className="tarjeta p-3.5">
      <div className="text-xs font-medium text-stone-500">{label}</div>
      <div className={`mt-0.5 text-xl font-bold tracking-tight ${tono === 'mal' ? 'text-rose-700' : tono === 'bien' ? 'text-emerald-700' : ''}`}>{valor}</div>
      {sub && <div className="mt-0.5 text-xs text-stone-500">{sub}</div>}
    </div>
  )
}

/** Reduce una foto subida para que quepa en localStorage */
export function comprimirImagen(file: File, max = 480): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * k
      c.height = img.height * k
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      res(c.toDataURL('image/jpeg', 0.7))
      URL.revokeObjectURL(img.src)
    }
    img.onerror = rej
    img.src = URL.createObjectURL(file)
  })
}

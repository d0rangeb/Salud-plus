import { cn } from '@/lib/utils'
import { estadoCitaColor, estadoCitaLabel, prioridadColor, prioridadLabel } from '@/lib/utils'
import type { EstadoCita, PrioridadCita } from '@/types'

interface BadgeProps {
  className?: string
  children: React.ReactNode
}

export function Badge({ className, children }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold', className)}>
      {children}
    </span>
  )
}

export function EstadoCitaBadge({ estado }: { estado: EstadoCita }) {
  return <Badge className={estadoCitaColor(estado)}>{estadoCitaLabel(estado)}</Badge>
}

export function PrioridadBadge({ prioridad }: { prioridad: PrioridadCita }) {
  return <Badge className={prioridadColor(prioridad)}>{prioridadLabel(prioridad)}</Badge>
}

export function EstadoBadge({ estado }: { estado: 'activo' | 'inactivo' }) {
  return (
    <Badge className={estado === 'activo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
      {estado === 'activo' ? 'Activo' : 'Inactivo'}
    </Badge>
  )
}

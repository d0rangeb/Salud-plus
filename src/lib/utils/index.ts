import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import type { EstadoCita, PrioridadCita } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string) {
  try {
    return format(parseISO(dateStr), "d 'de' MMMM yyyy", { locale: es })
  } catch {
    return dateStr
  }
}

export function formatTime(timeStr: string) {
  return timeStr.substring(0, 5)
}

export function formatDateTime(dateStr: string, timeStr: string) {
  return `${formatDate(dateStr)} — ${formatTime(timeStr)}`
}

export function getDiaSemana(num: number) {
  const dias = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
  return dias[num] ?? ''
}

export function generarCodigoPaciente() {
  const n = Math.floor(Math.random() * 9000) + 1000
  return `PAC-${n}`
}

export function estadoCitaLabel(estado: EstadoCita) {
  const map: Record<EstadoCita, string> = {
    pendiente:     'Pendiente',
    confirmada:    'Confirmada',
    atendida:      'Atendida',
    cancelada:     'Cancelada',
    reprogramada:  'Reprogramada',
  }
  return map[estado]
}

export function estadoCitaColor(estado: EstadoCita): string {
  const map: Record<EstadoCita, string> = {
    pendiente:     'bg-yellow-100 text-yellow-800',
    confirmada:    'bg-green-100 text-green-800',
    atendida:      'bg-blue-100 text-blue-800',
    cancelada:     'bg-red-100 text-red-800',
    reprogramada:  'bg-purple-100 text-purple-800',
  }
  return map[estado]
}

export function prioridadColor(prioridad: PrioridadCita): string {
  const map: Record<PrioridadCita, string> = {
    baja:       'bg-gray-100 text-gray-700',
    media:      'bg-blue-100 text-blue-700',
    alta:       'bg-orange-100 text-orange-700',
    emergencia: 'bg-red-100 text-red-700',
  }
  return map[prioridad]
}

export function prioridadLabel(prioridad: PrioridadCita) {
  const map: Record<PrioridadCita, string> = {
    baja:       'Baja',
    media:      'Media',
    alta:       'Alta',
    emergencia: 'Emergencia',
  }
  return map[prioridad]
}

export function getInitials(nombres: string, apellidos: string) {
  const n = nombres.trim().charAt(0).toUpperCase()
  const a = apellidos.trim().charAt(0).toUpperCase()
  return `${n}${a}`
}

export function calcularEdad(fechaNacimiento: string): number {
  const hoy = new Date()
  const nacimiento = parseISO(fechaNacimiento)
  let edad = hoy.getFullYear() - nacimiento.getFullYear()
  const m = hoy.getMonth() - nacimiento.getMonth()
  if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--
  }
  return edad
}

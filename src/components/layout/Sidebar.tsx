'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Heart, Home, Calendar, UserCircle, Stethoscope,
  FileText, Bell, LogOut, Users, ChevronLeft, ChevronRight,
  Lightbulb, LayoutDashboard, ClipboardList, UserCog, Menu, X
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'
import type { Rol } from '@/types'

interface NavItem {
  href: string
  icon: React.ElementType
  label: string
}

const patientNav: NavItem[] = [
  { href: '/dashboard',       icon: Home,         label: 'Inicio' },
  { href: '/citas',           icon: Calendar,     label: 'Mis citas' },
  { href: '/historial',       icon: FileText,     label: 'Historial médico' },
  { href: '/orientacion',     icon: Lightbulb,    label: 'Orientación rápida' },
  { href: '/notificaciones',  icon: Bell,         label: 'Notificaciones' },
  { href: '/perfil',          icon: UserCircle,   label: 'Mi perfil' },
]

const adminNav: NavItem[] = [
  { href: '/admin/dashboard',        icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/pacientes',        icon: Users,           label: 'Pacientes' },
  { href: '/admin/medicos',          icon: UserCog,         label: 'Médicos' },
  { href: '/admin/especialidades',   icon: Stethoscope,     label: 'Especialidades' },
  { href: '/admin/citas',            icon: ClipboardList,   label: 'Citas' },
]

const medicoNav: NavItem[] = [
  { href: '/medico/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/medico/citas',      icon: Calendar,        label: 'Mis citas' },
  { href: '/medico/pacientes',  icon: Users,           label: 'Pacientes' },
  { href: '/medico/historial',  icon: FileText,        label: 'Historial' },
  { href: '/perfil',            icon: UserCircle,      label: 'Mi perfil' },
]

interface Props {
  rol: Rol
  nombres: string
  apellidos: string
  notificaciones?: number
}

export function Sidebar({ rol, nombres, apellidos, notificaciones = 0 }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const nav = rol === 'admin' ? adminNav : rol === 'medico' ? medicoNav : patientNav
  const rolLabel = rol === 'admin' ? 'Administrador' : rol === 'medico' ? 'Médico' : 'Paciente'

  async function handleLogout() {
    await supabase.auth.signOut()
    toast.success('Sesión cerrada')
    router.push('/login')
  }

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-gray-100',
        collapsed && 'justify-center')}>
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
          <Heart className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-gray-900 text-base leading-none">Salud+</p>
            <p className="text-xs text-gray-400 mt-0.5">Portal Médico</p>
          </div>
        )}
      </div>

      {/* Perfil usuario */}
      {!collapsed && (
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
              {nombres.charAt(0)}{apellidos.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{nombres} {apellidos}</p>
              <p className="text-xs text-gray-400">{rolLabel}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navegación */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn('sidebar-link', active && 'active', collapsed && 'justify-center px-3')}
              title={collapsed ? label : undefined}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
              {!collapsed && label === 'Notificaciones' && notificaciones > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {notificaciones > 9 ? '9+' : notificaciones}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Cerrar sesión */}
      <div className="px-3 pb-4 border-t border-gray-100 pt-3">
        <button
          onClick={handleLogout}
          className={cn('sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-700',
            collapsed && 'justify-center px-3')}
          title={collapsed ? 'Cerrar sesión' : undefined}
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span>Cerrar sesión</span>}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Botón hamburguesa móvil */}
      <button
        className="fixed top-4 left-4 z-40 p-2 rounded-xl bg-white shadow-md border border-gray-100 lg:hidden"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="h-5 w-5 text-gray-600" />
      </button>

      {/* Overlay móvil */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar móvil */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col bg-white border-r border-gray-100',
        'w-64 transform transition-transform duration-300 lg:hidden',
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <button className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100" onClick={() => setMobileOpen(false)}>
          <X className="h-5 w-5 text-gray-500" />
        </button>
        {sidebarContent}
      </aside>

      {/* Sidebar desktop */}
      <aside className={cn(
        'hidden lg:flex flex-col h-screen sticky top-0 bg-white border-r border-gray-100',
        'transition-all duration-300',
        collapsed ? 'w-[68px]' : 'w-[240px]'
      )}>
        {sidebarContent}
        {/* Botón colapsar */}
        <button
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed
            ? <ChevronRight className="h-3 w-3 text-gray-500" />
            : <ChevronLeft  className="h-3 w-3 text-gray-500" />}
        </button>
      </aside>
    </>
  )
}

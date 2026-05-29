'use client'

import { Bell, Search } from 'lucide-react'
import Link from 'next/link'

interface Props {
  titulo: string
  subtitulo?: string
  nombres: string
  apellidos: string
  notificaciones?: number
}

export function Header({ titulo, subtitulo, nombres, apellidos, notificaciones = 0 }: Props) {
  return (
    <header className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{titulo}</h1>
        {subtitulo && <p className="text-gray-500 text-sm mt-0.5">{subtitulo}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Buscador oculto en móvil */}
        <div className="hidden md:flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 w-56 shadow-sm">
          <Search className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Buscar..."
            className="text-sm text-gray-600 placeholder-gray-400 bg-transparent outline-none w-full"
          />
        </div>

        {/* Notificaciones */}
        <Link href="/notificaciones" className="relative p-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
          <Bell className="h-5 w-5 text-gray-600" />
          {notificaciones > 0 && (
            <span className="absolute -top-1 -right-1 w-4.5 h-4.5 min-w-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none px-0.5">
              {notificaciones > 9 ? '9+' : notificaciones}
            </span>
          )}
        </Link>

        {/* Avatar usuario */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
            {nombres.charAt(0)}{apellidos.charAt(0)}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-gray-800 leading-none">{nombres}</p>
            <p className="text-xs text-gray-400">{apellidos}</p>
          </div>
        </div>
      </div>
    </header>
  )
}

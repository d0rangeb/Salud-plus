'use client'

import { useState, useEffect, useCallback } from 'react'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate } from '@/lib/utils'
import type { Notificacion, TipoNotificacion } from '@/types'

const tipoConfig: Record<TipoNotificacion, { color: string; icon: string }> = {
  cita:       { color: 'bg-blue-100 text-blue-700',   icon: '📅' },
  alerta:     { color: 'bg-yellow-100 text-yellow-700', icon: '⚠️' },
  sistema:    { color: 'bg-gray-100 text-gray-700',    icon: '🔔' },
  emergencia: { color: 'bg-red-100 text-red-700',     icon: '🚨' },
}

export default function NotificacionesPage() {
  const supabase = createClient()
  const [notifs, setNotifs]   = useState<Notificacion[]>([])
  const [loading, setLoading] = useState(true)
  const [perfilId, setPerfilId] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setPerfilId(user.id)

    const { data } = await supabase
      .from('notificaciones')
      .select('*')
      .eq('perfil_id', user.id)
      .order('created_at', { ascending: false })

    setNotifs((data ?? []) as Notificacion[])
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  async function marcarLeida(id: string) {
    await supabase.from('notificaciones').update({ leido: true }).eq('id', id)
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, leido: true } : n))
  }

  async function marcarTodasLeidas() {
    if (!perfilId) return
    await supabase.from('notificaciones').update({ leido: true }).eq('perfil_id', perfilId).eq('leido', false)
    setNotifs(prev => prev.map(n => ({ ...n, leido: true })))
    toast.success('Todas marcadas como leídas')
  }

  const noLeidas = notifs.filter(n => !n.leido).length

  if (loading) return <PageLoader />

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notificaciones</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {noLeidas > 0 ? `${noLeidas} sin leer` : 'Todo al día'}
          </p>
        </div>
        {noLeidas > 0 && (
          <button onClick={marcarTodasLeidas} className="btn-secondary text-sm">
            <CheckCheck className="h-4 w-4" /> Marcar todas como leídas
          </button>
        )}
      </div>

      <div className="card">
        {notifs.length === 0 ? (
          <EmptyState
            title="Sin notificaciones"
            description="No tienes notificaciones pendientes."
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {notifs.map(notif => {
              const cfg = tipoConfig[notif.tipo]
              return (
                <div
                  key={notif.id}
                  onClick={() => { if (!notif.leido) marcarLeida(notif.id) }}
                  className={`flex items-start gap-4 py-4 px-2 rounded-xl transition-colors cursor-pointer ${
                    notif.leido ? 'opacity-60' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
                    <span className="text-xl leading-none">{cfg.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-semibold ${notif.leido ? 'text-gray-600' : 'text-gray-900'}`}>
                        {notif.titulo}
                        {!notif.leido && (
                          <span className="ml-2 w-2 h-2 bg-blue-500 rounded-full inline-block" />
                        )}
                      </p>
                      <span className="text-[11px] text-gray-400 flex-shrink-0">
                        {formatDate(notif.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">{notif.mensaje}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

import { Calendar, FileText, Users, Stethoscope } from 'lucide-react'

const icons = {
  citas:          Calendar,
  historial:      FileText,
  pacientes:      Users,
  especialidades: Stethoscope,
  default:        FileText,
}

interface Props {
  type?: keyof typeof icons
  title?: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({
  type = 'default',
  title = 'Sin resultados',
  description = 'No hay información disponible aún.',
  action,
}: Props) {
  const Icon = icons[type]

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="rounded-2xl bg-gray-100 p-5 mb-5">
        <Icon className="h-10 w-10 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 max-w-xs">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

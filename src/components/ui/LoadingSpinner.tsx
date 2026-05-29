'use client'

import { cn } from '@/lib/utils'

interface Props {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  label?: string
}

export function LoadingSpinner({ size = 'md', className, label }: Props) {
  const sizes = { sm: 'h-4 w-4', md: 'h-7 w-7', lg: 'h-12 w-12' }

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <div
        className={cn(
          'animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600',
          sizes[size]
        )}
      />
      {label && <p className="text-sm text-gray-500">{label}</p>}
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="flex h-full min-h-[60vh] items-center justify-center">
      <LoadingSpinner size="lg" label="Cargando..." />
    </div>
  )
}

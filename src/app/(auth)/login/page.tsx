'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Heart, Eye, EyeOff, Fingerprint, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { loginSchema, type LoginFormData } from '@/lib/validations'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  async function onSubmit(data: LoginFormData) {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      toast.error('Correo o contraseña incorrectos. Verifique sus datos.')
      setLoading(false)
      return
    }

    toast.success('Bienvenido a Salud+')
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex flex-col">

      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
              <Heart className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-gray-900 leading-none">Salud+</p>
              <p className="text-xs text-gray-400">Portal del Paciente</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 hidden sm:block">
            Sistema Web de Atención Médica
          </p>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px]">

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Iniciar sesión</h1>
            <p className="text-gray-500 mt-2">Ingresa a tu portal médico personal</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-8">

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>

              {/* Correo */}
              <div>
                <label className="form-label">Correo electrónico</label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="ejemplo@correo.com"
                  className={`form-input ${errors.email ? 'form-input-error' : ''}`}
                  autoComplete="email"
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />{errors.email.message}
                  </p>
                )}
              </div>

              {/* Contraseña */}
              <div>
                <label className="form-label">Contraseña</label>
                <div className="relative">
                  <input
                    {...register('password')}
                    type={showPass ? 'text' : 'password'}
                    placeholder="Tu contraseña"
                    className={`form-input pr-11 ${errors.password ? 'form-input-error' : ''}`}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />{errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 text-base"
              >
                {loading ? 'Ingresando...' : 'Iniciar sesión'}
              </button>

            </form>

            {/* Separador */}
            <div className="flex items-center gap-3 my-6">
              <hr className="flex-1 border-gray-200" />
              <span className="text-xs text-gray-400 font-medium">— O —</span>
              <hr className="flex-1 border-gray-200" />
            </div>

            {/* Acceso biométrico (simulación visual) */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => toast('Acceso biométrico disponible próximamente', { icon: '👆' })}
                className="w-14 h-14 mx-auto rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center hover:bg-blue-50 hover:border-blue-300 transition-all group"
              >
                <Fingerprint className="h-7 w-7 text-gray-400 group-hover:text-blue-500 transition-colors" />
              </button>
              <p className="text-sm font-semibold text-gray-700 mt-3">Acceso biométrico</p>
              <p className="text-xs text-gray-400">Solo con tu huella digital</p>
            </div>

          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            ¿No tienes cuenta?{' '}
            <Link href="/register" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
              Regístrate aquí
            </Link>
          </p>

        </div>
      </main>

      <footer className="text-center py-4 text-xs text-gray-400">
        © 2025 Salud+ · Sistema Web Inteligente de Atención Médica
      </footer>
    </div>
  )
}

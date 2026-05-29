'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Heart, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { registerSchema, type RegisterFormData } from '@/lib/validations'
import { generarCodigoPaciente } from '@/lib/utils'

// Base de datos de DNI simulada (demo)
const demoDNI: Record<string, { nombres: string; apellidos: string }> = {
  '12345678': { nombres: 'Carlos Alberto',  apellidos: 'Mendoza Rodríguez' },
  '87654321': { nombres: 'María Elena',     apellidos: 'López Huamán' },
  '44556677': { nombres: 'Juan Carlos',     apellidos: 'Pérez Quispe' },
  '77665544': { nombres: 'Antonio Luis',    apellidos: 'Banderas Villar' },
}

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [showPass, setShowPass]         = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [loading, setLoading]           = useState(false)
  const [dniStatus, setDniStatus]       = useState<'idle' | 'checking' | 'found' | 'demo'>('idle')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) })

  const dniValue = watch('dni')

  // Simulación de consulta SUNAT
  function handleDniChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value.replace(/\D/g, '').slice(0, 8)
    setValue('dni', value)

    if (value.length === 8) {
      setDniStatus('checking')
      setTimeout(() => {
        const found = demoDNI[value]
        if (found) {
          setValue('nombres', found.nombres)
          setValue('apellidos', found.apellidos)
          setDniStatus('found')
        } else {
          setDniStatus('demo')
        }
      }, 1000)
    } else {
      setDniStatus('idle')
    }
  }

  async function onSubmit(data: RegisterFormData) {
    setLoading(true)
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            dni:       data.dni,
            nombres:   data.nombres,
            apellidos: data.apellidos,
            rol_id:    3,
          },
        },
      })

      if (authError) {
        if (authError.message.includes('already registered')) {
          toast.error('Este correo ya está registrado. Intenta iniciar sesión.')
        } else {
          toast.error(authError.message)
        }
        return
      }

      if (authData.user) {
        // Crear registro de paciente
        const codigoPaciente = generarCodigoPaciente()
        await supabase.from('pacientes').insert({
          perfil_id:       authData.user.id,
          codigo_paciente: codigoPaciente,
        })

        toast.success('¡Cuenta creada exitosamente! Bienvenido a Salud+')
        router.push('/dashboard')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex flex-col">

      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-900 leading-none">Salud+</p>
            <p className="text-xs text-gray-400">Portal del Paciente</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[520px]">

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Crear cuenta</h1>
            <p className="text-gray-500 mt-2">Regístrate para acceder a todos los servicios</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

              {/* DNI */}
              <div>
                <label className="form-label">
                  Número de DNI <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    {...register('dni')}
                    onChange={handleDniChange}
                    value={dniValue || ''}
                    type="text"
                    inputMode="numeric"
                    placeholder="12345678 (8 dígitos)"
                    maxLength={8}
                    className={`form-input ${errors.dni ? 'form-input-error' : ''}`}
                  />
                  {dniStatus === 'checking' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  )}
                  {(dniStatus === 'found' || dniStatus === 'demo') && (
                    <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-green-500" />
                  )}
                </div>
                {dniStatus === 'checking' && (
                  <p className="text-xs text-blue-500 mt-1">Verificando en RENIEC...</p>
                )}
                {dniStatus === 'found' && (
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> DNI verificado correctamente
                  </p>
                )}
                {dniStatus === 'demo' && (
                  <p className="text-xs text-green-600 mt-1">DNI válido — completa tu nombre</p>
                )}
                {errors.dni && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />{errors.dni.message}
                  </p>
                )}
              </div>

              {/* Nombres y Apellidos */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Nombres <span className="text-red-500">*</span></label>
                  <input
                    {...register('nombres')}
                    type="text"
                    placeholder="Tus nombres"
                    className={`form-input ${errors.nombres ? 'form-input-error' : ''}`}
                  />
                  {errors.nombres && <p className="mt-1 text-xs text-red-600">{errors.nombres.message}</p>}
                </div>
                <div>
                  <label className="form-label">Apellidos <span className="text-red-500">*</span></label>
                  <input
                    {...register('apellidos')}
                    type="text"
                    placeholder="Tus apellidos"
                    className={`form-input ${errors.apellidos ? 'form-input-error' : ''}`}
                  />
                  {errors.apellidos && <p className="mt-1 text-xs text-red-600">{errors.apellidos.message}</p>}
                </div>
              </div>

              {/* Correo */}
              <div>
                <label className="form-label">Correo electrónico <span className="text-red-500">*</span></label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="tu@correo.com"
                  className={`form-input ${errors.email ? 'form-input-error' : ''}`}
                />
                {errors.email && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.email.message}</p>}
              </div>

              {/* Teléfono */}
              <div>
                <label className="form-label">Teléfono <span className="text-gray-400 font-normal">(opcional)</span></label>
                <input
                  {...register('telefono')}
                  type="tel"
                  inputMode="numeric"
                  placeholder="987654321"
                  maxLength={9}
                  className="form-input"
                />
              </div>

              {/* Contraseña */}
              <div>
                <label className="form-label">Contraseña <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    {...register('password')}
                    type={showPass ? 'text' : 'password'}
                    placeholder="Mín. 8 caracteres, 1 mayúscula, 1 número"
                    className={`form-input pr-11 ${errors.password ? 'form-input-error' : ''}`}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.password.message}</p>}
              </div>

              {/* Confirmar contraseña */}
              <div>
                <label className="form-label">Confirmar contraseña <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    {...register('confirmPassword')}
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Repite tu contraseña"
                    className={`form-input pr-11 ${errors.confirmPassword ? 'form-input-error' : ''}`}
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.confirmPassword.message}</p>}
              </div>

              <p className="text-xs text-gray-500 bg-blue-50 rounded-xl px-4 py-3 border border-blue-100">
                Al registrarte aceptas que tus datos serán usados exclusivamente para la gestión de tus citas médicas y nunca serán compartidos con terceros.
              </p>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
                {loading ? 'Creando cuenta...' : 'Crear cuenta gratuita'}
              </button>

            </form>
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="font-semibold text-blue-600 hover:underline">
              Inicia sesión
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

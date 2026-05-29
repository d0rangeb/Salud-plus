import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'El correo es obligatorio')
    .email('Ingresa un correo válido'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
})

export const registerSchema = z
  .object({
    dni: z
      .string()
      .length(8, 'El DNI debe tener exactamente 8 dígitos')
      .regex(/^\d{8}$/, 'El DNI solo debe contener números'),
    nombres: z
      .string()
      .min(2, 'Ingresa tu nombre completo')
      .max(100, 'Nombre demasiado largo'),
    apellidos: z
      .string()
      .min(2, 'Ingresa tus apellidos')
      .max(100, 'Apellidos demasiado largos'),
    email: z
      .string()
      .min(1, 'El correo es obligatorio')
      .email('Ingresa un correo válido'),
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres')
      .regex(/[A-Z]/, 'Debe contener al menos una mayúscula')
      .regex(/[0-9]/, 'Debe contener al menos un número'),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
    telefono: z
      .string()
      .regex(/^\d{9}$/, 'El teléfono debe tener 9 dígitos')
      .optional()
      .or(z.literal('')),
    fecha_nacimiento: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })

export const citaSchema = z.object({
  especialidad_id: z.string().min(1, 'Selecciona una especialidad'),
  medico_id: z.string().min(1, 'Selecciona un médico'),
  fecha_cita: z.string().min(1, 'Selecciona una fecha'),
  hora_cita: z.string().min(1, 'Selecciona un horario'),
  motivo: z.string().min(5, 'Describe el motivo de la consulta (mín. 5 caracteres)').max(500),
  prioridad: z.enum(['baja', 'media', 'alta', 'emergencia']),
})

export const pacienteSchema = z.object({
  dni: z.string().length(8, 'El DNI debe tener 8 dígitos').regex(/^\d{8}$/),
  nombres: z.string().min(2).max(100),
  apellidos: z.string().min(2).max(100),
  email: z.string().email('Correo inválido'),
  telefono: z.string().optional(),
  fecha_nacimiento: z.string().optional(),
  direccion: z.string().optional(),
  contacto_emergencia: z.string().optional(),
  telefono_emergencia: z.string().optional(),
  observaciones: z.string().optional(),
})

export const especialidadSchema = z.object({
  nombre: z.string().min(2, 'Nombre muy corto').max(100),
  descripcion: z.string().optional(),
  icono: z.string().optional(),
  estado: z.enum(['activo', 'inactivo']),
})

export const historialSchema = z.object({
  paciente_id: z.string().min(1, 'Selecciona el paciente'),
  cita_id: z.string().optional(),
  descripcion: z.string().min(10, 'Describe la consulta (mín. 10 caracteres)').max(2000),
  diagnostico: z.string().optional(),
  tratamiento: z.string().optional(),
  recomendaciones: z.string().optional(),
})

export const perfilSchema = z.object({
  nombres: z.string().min(2).max(100),
  apellidos: z.string().min(2).max(100),
  telefono: z.string().regex(/^\d{9}$/, 'El teléfono debe tener 9 dígitos').optional().or(z.literal('')),
  fecha_nacimiento: z.string().optional(),
  direccion: z.string().max(200).optional(),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type CitaFormData = z.infer<typeof citaSchema>
export type PacienteFormData = z.infer<typeof pacienteSchema>
export type EspecialidadFormData = z.infer<typeof especialidadSchema>
export type HistorialFormData = z.infer<typeof historialSchema>
export type PerfilFormData = z.infer<typeof perfilSchema>

// ============================================================
// SALUD+ — Definiciones de tipos TypeScript
// ============================================================

export type Rol = 'admin' | 'medico' | 'paciente'

export type EstadoCita = 'pendiente' | 'confirmada' | 'atendida' | 'cancelada' | 'reprogramada'
export type PrioridadCita = 'baja' | 'media' | 'alta' | 'emergencia'
export type TipoNotificacion = 'cita' | 'alerta' | 'sistema' | 'emergencia'
export type EstadoRegistro = 'activo' | 'inactivo'

// ---- Tablas base ----

export interface RolDB {
  id: number
  nombre: Rol
  descripcion: string | null
  created_at: string
}

export interface Perfil {
  id: string
  rol_id: number
  dni: string
  nombres: string
  apellidos: string
  email: string
  telefono: string | null
  fecha_nacimiento: string | null
  direccion: string | null
  estado: EstadoRegistro
  created_at: string
  updated_at: string
  roles?: RolDB
}

export interface Paciente {
  id: string
  perfil_id: string
  codigo_paciente: string
  contacto_emergencia: string | null
  telefono_emergencia: string | null
  observaciones: string | null
  created_at: string
  updated_at: string
  perfiles?: Perfil
}

export interface Especialidad {
  id: string
  nombre: string
  descripcion: string | null
  icono: string | null
  estado: EstadoRegistro
  created_at: string
  updated_at: string
}

export interface Medico {
  id: string
  perfil_id: string
  especialidad_id: string
  numero_colegiatura: string
  experiencia_anios: number
  descripcion: string | null
  consultorio: string | null
  estado: EstadoRegistro
  created_at: string
  updated_at: string
  perfiles?: Perfil
  especialidades?: Especialidad
}

export interface HorarioMedico {
  id: string
  medico_id: string
  dia_semana: number
  hora_inicio: string
  hora_fin: string
  cupos: number
  estado: EstadoRegistro
  created_at: string
  updated_at: string
  medicos?: Medico
}

export interface Cita {
  id: string
  paciente_id: string
  medico_id: string
  especialidad_id: string
  fecha_cita: string
  hora_cita: string
  motivo: string | null
  estado: EstadoCita
  prioridad: PrioridadCita
  codigo_confirmacion: string
  created_at: string
  updated_at: string
  pacientes?: Paciente
  medicos?: Medico
  especialidades?: Especialidad
}

export interface HistorialMedico {
  id: string
  paciente_id: string
  cita_id: string | null
  medico_id: string
  descripcion: string
  diagnostico: string | null
  tratamiento: string | null
  recomendaciones: string | null
  created_at: string
  updated_at: string
  pacientes?: Paciente
  medicos?: Medico
  citas?: Cita
}

export interface Notificacion {
  id: string
  perfil_id: string
  titulo: string
  mensaje: string
  tipo: TipoNotificacion
  leido: boolean
  created_at: string
}

export interface OrientacionMedica {
  id: string
  titulo: string
  descripcion: string | null
  sintomas_referenciales: string | null
  especialidad_id: string | null
  prioridad_sugerida: PrioridadCita
  estado: EstadoRegistro
  created_at: string
  updated_at: string
  especialidades?: Especialidad
}

// ---- Tipos de formularios ----

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  dni: string
  nombres: string
  apellidos: string
  email: string
  password: string
  confirmPassword: string
  telefono?: string
  fecha_nacimiento?: string
}

export interface CitaForm {
  especialidad_id: string
  medico_id: string
  fecha_cita: string
  hora_cita: string
  motivo: string
  prioridad: PrioridadCita
}

export interface PacienteForm {
  dni: string
  nombres: string
  apellidos: string
  email: string
  telefono?: string
  fecha_nacimiento?: string
  direccion?: string
  contacto_emergencia?: string
  telefono_emergencia?: string
  observaciones?: string
}

export interface MedicoForm {
  perfil_id: string
  especialidad_id: string
  numero_colegiatura: string
  experiencia_anios: number
  descripcion?: string
  consultorio?: string
}

export interface EspecialidadForm {
  nombre: string
  descripcion?: string
  icono?: string
  estado: EstadoRegistro
}

export interface HistorialForm {
  paciente_id: string
  cita_id?: string
  descripcion: string
  diagnostico?: string
  tratamiento?: string
  recomendaciones?: string
}

// ---- Estado de usuario autenticado ----

export interface AuthUser {
  id: string
  email: string
  perfil: Perfil | null
  rol: Rol
}

// ---- Respuestas genéricas ----

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}

// ---- Dashboard stats ----

export interface DashboardStats {
  proximaCita: Cita | null
  citasCompletadas: number
  totalEspecialidades: number
  totalMedicos: number
  notificacionesNoLeidas: number
}

export interface AdminStats {
  totalPacientes: number
  totalMedicos: number
  citasHoy: number
  citasPendientes: number
  citasEmergencia: number
}

'use client'

import { useState } from 'react'
import { Lightbulb, Search, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react'
import Link from 'next/link'

// Motor de sugerencias basado en palabras clave (sin IA)
const reglas = [
  { keywords: ['dolor pecho','palpitaciones','corazón','presión','infarto','cardiovascular'],
    especialidad: 'Cardiología', prioridad: 'emergencia',
    mensaje: 'Los síntomas cardíacos requieren atención URGENTE. Acude a Emergencias de inmediato.' },
  { keywords: ['fiebre','temperatura alta','escalofríos','resfrío','gripe','malestar'],
    especialidad: 'Medicina General', prioridad: 'media',
    mensaje: 'Medicina General puede evaluar y orientar tu tratamiento inicial.' },
  { keywords: ['niño','bebé','pediatría','infante','recién nacido','hijo pequeño'],
    especialidad: 'Pediatría', prioridad: 'alta',
    mensaje: 'Para niños, el especialista en Pediatría es el más indicado.' },
  { keywords: ['piel','manchas','acné','sarpullido','alergia','dermatitis','urticaria'],
    especialidad: 'Dermatología', prioridad: 'media',
    mensaje: 'Dermatología trata todas las condiciones de la piel y cabello.' },
  { keywords: ['diente','muela','encía','boca','dental','ortodoncia'],
    especialidad: 'Odontología', prioridad: 'media',
    mensaje: 'Odontología atiende todos los problemas de salud bucal.' },
  { keywords: ['tristeza','ansiedad','depresión','estrés','pánico','insomnio','emocional'],
    especialidad: 'Psicología', prioridad: 'media',
    mensaje: 'La salud mental es fundamental. Psicología te puede ayudar.' },
  { keywords: ['cabeza','migraña','cefalea','mareo','desmayo','neurológico','nervio'],
    especialidad: 'Neurología', prioridad: 'media',
    mensaje: 'Neurología evalúa síntomas relacionados al sistema nervioso.' },
  { keywords: ['ojo','vista','visión','glaucoma','catarata','oftalmológico'],
    especialidad: 'Oftalmología', prioridad: 'media',
    mensaje: 'Oftalmología se especializa en salud visual y enfermedades oculares.' },
  { keywords: ['hueso','fractura','rodilla','columna','espalda','lesión','golpe'],
    especialidad: 'Traumatología', prioridad: 'alta',
    mensaje: 'Traumatología atiende lesiones del sistema músculo-esquelético.' },
  { keywords: ['estómago','digestión','acidez','náusea','diarrea','gastritis','colon'],
    especialidad: 'Gastroenterología', prioridad: 'media',
    mensaje: 'Gastroenterología trata las enfermedades del sistema digestivo.' },
  { keywords: ['embarazo','menstruación','ovario','útero','ginecológico','ciclo'],
    especialidad: 'Ginecología', prioridad: 'media',
    mensaje: 'Ginecología atiende la salud reproductiva y hormonal femenina.' },
  { keywords: ['emergencia','grave','urgente','accidente','sangrado abundante','inconsciente'],
    especialidad: 'Emergencias', prioridad: 'emergencia',
    mensaje: 'Dirígete INMEDIATAMENTE al módulo de Emergencias o llama al 116.' },
]

const prioridadConfig = {
  emergencia: { color: 'bg-red-100 border-red-300 text-red-800',   icon: '🚨', label: 'Emergencia' },
  alta:       { color: 'bg-orange-100 border-orange-300 text-orange-800', icon: '⚠️', label: 'Atención prioritaria' },
  media:      { color: 'bg-blue-100 border-blue-300 text-blue-800',  icon: 'ℹ️', label: 'Consulta regular' },
  baja:       { color: 'bg-green-100 border-green-300 text-green-800', icon: '✅', label: 'Consulta preventiva' },
}

interface Sugerencia {
  especialidad: string
  prioridad: 'emergencia' | 'alta' | 'media' | 'baja'
  mensaje: string
}

export default function OrientacionPage() {
  const [sintoma, setSintoma] = useState('')
  const [sugerencia, setSugerencia] = useState<Sugerencia | null>(null)
  const [buscado, setBuscado] = useState(false)

  function buscar() {
    if (!sintoma.trim() || sintoma.length < 3) return
    setBuscado(true)

    const lower = sintoma.toLowerCase()
    const encontrado = reglas.find(r =>
      r.keywords.some(k => lower.includes(k))
    )

    if (encontrado) {
      setSugerencia({
        especialidad: encontrado.especialidad,
        prioridad: encontrado.prioridad as Sugerencia['prioridad'],
        mensaje: encontrado.mensaje,
      })
    } else {
      setSugerencia({
        especialidad: 'Medicina General',
        prioridad: 'baja',
        mensaje: 'Para síntomas no específicos, Medicina General puede orientarte y derivarte a la especialidad correcta.',
      })
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orientación médica rápida</h1>
        <p className="text-gray-500 text-sm mt-1">
          Describe tu síntoma y te sugeriremos la especialidad indicada
        </p>
      </div>

      {/* Aviso legal */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
        <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800">
          <strong>Importante:</strong> Esta herramienta NO reemplaza una consulta médica real.
          Es solo orientativa. Para emergencias, llama al <strong>116</strong> o acude a urgencias.
        </div>
      </div>

      {/* Formulario de búsqueda */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="h-5 w-5 text-blue-600" />
          <h2 className="font-semibold text-gray-800">¿Qué síntomas tienes?</h2>
        </div>

        <textarea
          value={sintoma}
          onChange={e => { setSintoma(e.target.value); setBuscado(false); setSugerencia(null) }}
          rows={4}
          placeholder="Describe tu síntoma con tus propias palabras. Ejemplo: 'Me duele mucho el pecho cuando respiro profundo' o 'Mi hijo tiene fiebre alta desde ayer'"
          className="form-input resize-none text-base"
        />

        <p className="text-xs text-gray-400">
          Puedes describir el dolor, la zona del cuerpo, la duración o la intensidad.
        </p>

        <button
          onClick={buscar}
          disabled={sintoma.length < 3}
          className="btn-primary w-full py-3.5 text-base"
        >
          <Search className="h-5 w-5" />
          Buscar orientación
        </button>
      </div>

      {/* Resultado */}
      {buscado && sugerencia && (
        <div className={`rounded-2xl border p-6 ${prioridadConfig[sugerencia.prioridad].color}`}>
          <div className="flex items-start gap-3 mb-4">
            <span className="text-2xl">{prioridadConfig[sugerencia.prioridad].icon}</span>
            <div>
              <p className="font-bold text-lg">{prioridadConfig[sugerencia.prioridad].label}</p>
              <p className="text-sm mt-0.5 opacity-80">{sugerencia.mensaje}</p>
            </div>
          </div>

          <div className="bg-white/60 rounded-xl p-4 mb-4">
            <p className="text-sm font-semibold mb-1">Especialidad sugerida</p>
            <p className="text-xl font-bold">{sugerencia.especialidad}</p>
          </div>

          {sugerencia.prioridad !== 'emergencia' ? (
            <Link
              href={`/citas?nueva=1`}
              className="btn-primary inline-flex w-full justify-center gap-2"
            >
              <CheckCircle2 className="h-5 w-5" />
              Agendar cita en {sugerencia.especialidad}
              <ArrowRight className="h-5 w-5" />
            </Link>
          ) : (
            <div className="text-center text-sm font-bold text-red-800 bg-red-200 rounded-xl py-3">
              🚨 DIRÍGETE A EMERGENCIAS INMEDIATAMENTE
            </div>
          )}
        </div>
      )}

      {/* Sintomas comunes */}
      {!buscado && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">Síntomas frecuentes — Toca para usar</h3>
          <div className="flex flex-wrap gap-2">
            {[
              'Dolor de cabeza', 'Fiebre', 'Dolor de muela',
              'Dolor de pecho', 'Tristeza y ansiedad', 'Manchas en la piel',
              'Dolor de espalda', 'Visión borrosa', 'Náuseas y vómitos',
              'Tos persistente', 'Dolor de rodilla', 'Problemas de ciclo',
            ].map(s => (
              <button
                key={s}
                onClick={() => { setSintoma(s); setBuscado(false); setSugerencia(null) }}
                className="px-3 py-1.5 bg-gray-100 hover:bg-blue-100 hover:text-blue-700 rounded-full text-sm text-gray-700 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}

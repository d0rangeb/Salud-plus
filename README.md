# Salud+ — Portal del Paciente

**Sistema Web Inteligente de Atención Médica para mejorar el acceso rápido, la organización y la orientación digital de pacientes.**

---

## Descripción

Salud+ es un sistema web CRUD completo que permite a pacientes, médicos y administradores gestionar citas médicas, historial clínico, especialidades y orientación digital de salud. Resuelve los problemas de largas colas, desorganización y falta de digitalización en centros de salud.

---

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 14 (App Router) |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS |
| Base de datos | PostgreSQL (Supabase) |
| Autenticación | Supabase Auth |
| Formularios | React Hook Form + Zod |
| Iconos | Lucide React |
| Toasts | React Hot Toast |
| Deploy | Vercel |

---

## Instalación

### 1. Clonar e instalar dependencias

```bash
git clone <url-del-repositorio>
cd salud-plus
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus valores de Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Configuración de Supabase

### 1. Crear el proyecto

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Crea un nuevo proyecto (elige región más cercana)
3. Espera a que el proyecto esté listo (~2 minutos)
4. En **Settings > API** copia tus credenciales al `.env.local`

### 2. Ejecutar la migración SQL

1. Ve a **SQL Editor** en tu dashboard de Supabase
2. Copia el contenido completo de `supabase/migrations/001_init.sql`
3. Pégalo en el editor y presiona **Run**
4. Verifica que no haya errores en la salida

### 3. Crear usuarios de prueba

En **Authentication > Users**, crea los siguientes usuarios con el botón "Create User":

| Email | Contraseña | Rol |
|-------|-----------|-----|
| admin@saludplus.pe | Admin1234! | admin |
| dr.garcia@saludplus.pe | Medico1234! | medico |
| dr.torres@saludplus.pe | Medico1234! | medico |
| carlos@demo.pe | Paciente123! | paciente |
| maria@demo.pe | Paciente123! | paciente |
| pedro@demo.pe | Paciente123! | paciente |

### 4. Insertar datos de prueba

1. Copia los UUIDs generados por Supabase para cada usuario
2. Abre `supabase/seed.sql`
3. Descomenta el bloque de `INSERT` al final
4. Reemplaza `UUID_ADMIN`, `UUID_MED1`, `UUID_MED2`, `UUID_PAC1`...`UUID_PAC5` con los UUIDs reales
5. Ejecuta en el **SQL Editor**

---

## Cómo correr localmente

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

Para verificar tipos TypeScript:
```bash
npm run type-check
```

Para linting:
```bash
npm run lint
```

Para build de producción:
```bash
npm run build
```

---

## Cómo desplegar en Vercel

### Opción A — Desde GitHub

1. Sube el proyecto a un repositorio en GitHub
2. Ve a [vercel.com](https://vercel.com) y conecta tu cuenta GitHub
3. Importa el repositorio
4. En la configuración del proyecto, agrega las variables de entorno:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (tu URL de producción en Vercel)
5. Presiona **Deploy**

### Opción B — Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Configuración del redirect URL en Supabase

En **Authentication > URL Configuration**:
- Site URL: `https://tu-dominio.vercel.app`
- Redirect URLs: `https://tu-dominio.vercel.app/**`

---

## Estructura del proyecto

```
salud-plus/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx          # Página de inicio de sesión
│   │   │   └── register/page.tsx       # Registro de paciente
│   │   ├── (paciente)/
│   │   │   ├── layout.tsx              # Layout con sidebar paciente
│   │   │   ├── dashboard/page.tsx      # Dashboard del paciente
│   │   │   ├── citas/page.tsx          # Gestión de citas
│   │   │   ├── historial/page.tsx      # Historial médico personal
│   │   │   ├── orientacion/page.tsx    # Orientación médica rápida
│   │   │   ├── notificaciones/page.tsx # Notificaciones
│   │   │   └── perfil/page.tsx         # Editar perfil personal
│   │   ├── admin/
│   │   │   ├── layout.tsx              # Layout con sidebar admin
│   │   │   ├── dashboard/page.tsx      # Dashboard administrativo
│   │   │   ├── pacientes/page.tsx      # CRUD de pacientes
│   │   │   ├── medicos/page.tsx        # CRUD de médicos
│   │   │   ├── especialidades/page.tsx # CRUD de especialidades
│   │   │   └── citas/page.tsx          # Gestión global de citas
│   │   ├── medico/
│   │   │   ├── layout.tsx              # Layout con sidebar médico
│   │   │   ├── dashboard/page.tsx      # Dashboard del médico
│   │   │   ├── citas/page.tsx          # Citas del médico
│   │   │   ├── pacientes/page.tsx      # Pacientes del médico
│   │   │   └── historial/page.tsx      # Registrar historial
│   │   ├── layout.tsx                  # Layout raíz
│   │   ├── page.tsx                    # Redirección inteligente por rol
│   │   └── globals.css                 # Estilos globales Tailwind
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx             # Barra lateral colapsable
│   │   │   └── Header.tsx              # Cabecera con búsqueda y notif.
│   │   └── ui/
│   │       ├── Badge.tsx               # Badges de estado y prioridad
│   │       ├── EmptyState.tsx          # Estado vacío reutilizable
│   │       ├── LoadingSpinner.tsx      # Indicadores de carga
│   │       └── Modal.tsx               # Modal + diálogo de confirmación
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts               # Cliente Supabase (browser)
│   │   │   └── server.ts               # Cliente Supabase (servidor SSR)
│   │   ├── utils/index.ts              # Utilidades generales
│   │   └── validations/index.ts        # Schemas Zod de validación
│   └── types/index.ts                  # Definiciones TypeScript
├── supabase/
│   ├── migrations/001_init.sql         # Schema completo de la BD
│   └── seed.sql                        # Datos de prueba
├── .env.example                        # Template de variables de entorno
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## Módulos del sistema

### Paciente
- **Dashboard**: Resumen de citas, estadísticas y accesos rápidos
- **Mis Citas**: Agendar, ver y cancelar citas con filtros por estado
- **Historial Médico**: Ver todas las atenciones realizadas
- **Orientación Rápida**: Motor de sugerencias por síntomas (sin IA, basado en reglas)
- **Notificaciones**: Alertas del sistema y confirmaciones de citas
- **Perfil**: Editar datos personales

### Administrador
- **Dashboard**: Métricas globales, alertas de emergencia y tabla de últimas citas
- **Pacientes**: Buscar, ver y activar/desactivar pacientes
- **Médicos**: Ver y editar información de médicos
- **Especialidades**: CRUD completo de especialidades
- **Citas**: Tabla completa con filtros y cambio de estado

### Médico
- **Dashboard**: Citas del día y pendientes
- **Mis Citas**: Ver y actualizar estado de sus citas
- **Pacientes**: Lista de pacientes asignados
- **Historial**: Registrar atenciones con diagnóstico y tratamiento

---

## Roles y permisos

| Acción | Paciente | Médico | Admin |
|--------|----------|--------|-------|
| Ver sus citas | ✅ | ✅ (propias) | ✅ |
| Crear cita | ✅ | — | ✅ |
| Cancelar cita | ✅ (propias) | ✅ | ✅ |
| Registrar historial | — | ✅ | ✅ |
| Ver historial | Solo propio | Sus pacientes | ✅ |
| CRUD especialidades | — | — | ✅ |
| CRUD médicos | — | — | ✅ |
| Ver todos los pacientes | — | Solo asignados | ✅ |
| Panel administración | — | — | ✅ |

---

## Recomendaciones futuras

1. **Pago en línea**: Integrar Stripe o Culqi para copagos y reservas
2. **Videoconsultas**: Integración con WebRTC o servicio como Daily.co
3. **Recordatorios SMS/WhatsApp**: Twilio para notificaciones automáticas
4. **Calendario visual**: Reemplazar el `<input type="date">` con FullCalendar
5. **Biometría real**: WebAuthn API para autenticación biométrica nativa
6. **Integración RENIEC/SUNAT**: API real para validación de DNI
7. **App móvil**: React Native con Expo usando la misma API de Supabase
8. **Exportar a PDF**: Historial médico y recetas en PDF con react-pdf
9. **Dashboard analytics**: Métricas con Recharts o Chart.js
10. **Soporte para múltiples sedes**: Multi-tenant con `sede_id` en las tablas principales

---

## Soporte

Para reportar problemas o sugerencias, contacta al equipo de desarrollo.

---

© 2025 Salud+ · Sistema Web Inteligente de Atención Médica

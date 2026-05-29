# SALUD+ — Guía de Pruebas del Sistema

## Usuarios Demo

| Rol      | Email                    | Contraseña   |
|----------|--------------------------|--------------|
| Admin    | admin@saludplus.pe       | Demo123456   |
| Médico   | medico@saludplus.pe      | Demo123456   |
| Paciente | paciente@saludplus.pe    | Demo123456   |

**Usuarios adicionales para pruebas avanzadas:**

| Nombre              | Email                      | Contraseña  | Rol      |
|---------------------|----------------------------|-------------|----------|
| Dra. Ana Torres     | dra.torres@saludplus.pe    | Demo123456  | médico   |
| Dr. Roberto Martínez| dr.martinez@saludplus.pe   | Demo123456  | médico   |
| Dra. Carmen Flores  | dra.flores@saludplus.pe    | Demo123456  | médico   |
| Dr. Miguel Chávez   | dr.chavez@saludplus.pe     | Demo123456  | médico   |
| María López         | maria.lopez@demo.pe        | Demo123456  | paciente |
| Pedro Quispe        | pedro.quispe@demo.pe       | Demo123456  | paciente |
| Lucía Vargas        | lucia.vargas@demo.pe       | Demo123456  | paciente |

---

## Cómo Ejecutar los Datos en Supabase

### Paso 1 — Ejecutar la migración base (solo la primera vez)

1. Ve a **Supabase Dashboard → SQL Editor**
2. Copia y pega el contenido de `supabase/migrations/001_init.sql`
3. Haz clic en **Run**

### Paso 2 — Ejecutar los datos demo

1. En el SQL Editor, copia y pega el contenido de `supabase/demo-data.sql`
2. Haz clic en **Run**
3. Verifica que no haya errores en el panel de resultados

### Paso 3 — Verificar la carga

Ejecuta esta consulta para confirmar:

```sql
SELECT 'especialidades'      AS tabla, COUNT(*) AS total FROM public.especialidades
UNION ALL
SELECT 'orientaciones',                COUNT(*)          FROM public.orientaciones_medicas
UNION ALL
SELECT 'perfiles',                     COUNT(*)          FROM public.perfiles
UNION ALL
SELECT 'pacientes',                    COUNT(*)          FROM public.pacientes
UNION ALL
SELECT 'medicos',                      COUNT(*)          FROM public.medicos
UNION ALL
SELECT 'horarios',                     COUNT(*)          FROM public.horarios_medicos
UNION ALL
SELECT 'citas',                        COUNT(*)          FROM public.citas
UNION ALL
SELECT 'historial',                    COUNT(*)          FROM public.historial_medico
UNION ALL
SELECT 'notificaciones',               COUNT(*)          FROM public.notificaciones
UNION ALL
SELECT 'auditoria',                    COUNT(*)          FROM public.auditoria;
```

**Resultado esperado:**

| tabla          | total |
|----------------|-------|
| especialidades | 12    |
| orientaciones  | 15    |
| perfiles       | 21    |
| pacientes      | 15    |
| medicos        | 5     |
| horarios       | 25    |
| citas          | 33    |
| historial      | 11    |
| notificaciones | ~30   |
| auditoria      | 6     |

---

## Cómo Limpiar y Recargar los Datos

Ejecuta esto en el SQL Editor para borrar todos los datos demo y volver a cargarlos:

```sql
-- Limpieza manual (si demo-data.sql no se puede re-ejecutar completo)
DELETE FROM public.auditoria;
DELETE FROM public.notificaciones;
DELETE FROM public.historial_medico;
DELETE FROM public.citas;
DELETE FROM public.orientaciones_medicas;
DELETE FROM public.horarios_medicos;
DELETE FROM public.medicos;
DELETE FROM public.pacientes;
DELETE FROM public.perfiles;
DELETE FROM auth.users
  WHERE email LIKE '%@saludplus.pe' OR email LIKE '%@demo.pe';
DELETE FROM public.especialidades;
```

Luego vuelve a ejecutar `demo-data.sql`.

> El script `demo-data.sql` ya incluye la limpieza al inicio, por lo que re-ejecutarlo completo es suficiente.

---

## Escenarios de Prueba

---

### 1. Login como Administrador

**Cuenta:** `admin@saludplus.pe` / `Demo123456`

#### Dashboard General
- [ ] Verificar que el card **"Total Pacientes"** muestra **15**
- [ ] Verificar que el card **"Total Médicos"** muestra **5**
- [ ] Verificar que el card **"Citas Hoy"** muestra las citas del día actual
- [ ] Verificar que el card **"Citas Pendientes"** tiene datos
- [ ] Confirmar que las estadísticas cambian dinámicamente

#### Gestión de Especialidades (CRUD)
- [ ] Ir a **Especialidades** y verificar que se listan las 12 especialidades
- [ ] Crear una nueva especialidad (ej. "Nutrición")
- [ ] Editar la especialidad creada (cambiar descripción)
- [ ] Cambiar estado a **inactivo** — confirmar que no aparece en el selector de citas
- [ ] Eliminar la especialidad de prueba

#### Gestión de Médicos (CRUD)
- [ ] Listar médicos — deben aparecer los 5 con su especialidad
- [ ] Verificar que el Dr. García muestra "Cardiología"
- [ ] Editar un médico (cambiar consultorio)
- [ ] Cambiar estado del Dr. Martínez a **inactivo** — verificar que no aparece disponible para citas
- [ ] Volver a activar el médico

#### Gestión de Pacientes (CRUD)
- [ ] Listar pacientes — verificar que se ven los 15 registros
- [ ] Buscar paciente por nombre: "Carlos"
- [ ] Ver detalle del paciente Carlos Mendoza — debe mostrar historial y citas
- [ ] Editar datos de un paciente (dirección)
- [ ] Registrar un nuevo paciente desde admin

#### Horarios Médicos
- [ ] Ver horarios del Dr. García — debe tener 5 entradas (4 activas, 1 inactiva)
- [ ] Verificar que el horario inactivo del viernes tarde aparece diferenciado
- [ ] Agregar un horario nuevo para un médico
- [ ] Intentar crear horario con hora_fin < hora_inicio — debe fallar

---

### 2. Login como Médico

**Cuenta:** `medico@saludplus.pe` / `Demo123456` (Dr. Carlos García — Cardiología)

#### Dashboard del Médico
- [ ] Ver **"Citas de Hoy"** — debe mostrar la cita de emergencia de Carlos Mendoza a las 08:00
- [ ] Ver **"Próximas Citas"** — debe mostrar las citas futuras asignadas al Dr. García
- [ ] Verificar que solo ve SUS citas, no las de otros médicos

#### Gestión de Citas
- [ ] Ver la cita de emergencia de hoy (estado: **confirmada**, prioridad: **emergencia**)
- [ ] Cambiar estado de una cita pendiente a **atendida**
- [ ] Verificar que al marcar como atendida se habilita el formulario de historial médico

#### Registro de Historial Médico
- [ ] Seleccionar la cita de Elena Paredes (post-IAMCEST) para ver el historial registrado
- [ ] Registrar historial para la cita de Carlos Mendoza de hoy:
  - Descripción: "Paciente con palpitaciones. ECG normal en urgencias."
  - Diagnóstico: "Crisis hipertensiva. Arritmia sinusal."
  - Tratamiento: "Ajuste de medicación antihipertensiva."
  - Recomendaciones: "Reposo, control en 48 horas."
- [ ] Verificar que el historial queda guardado y visible

#### Visualización de Pacientes
- [ ] Ver ficha de Carlos Mendoza — debe mostrar observaciones y contacto de emergencia
- [ ] Ver historial médico completo del paciente

---

### 3. Login como Paciente

**Cuenta:** `paciente@saludplus.pe` / `Demo123456` (Carlos Mendoza)

#### Dashboard del Paciente
- [ ] Ver **"Próxima Cita"** — debe mostrar la cita de emergencia de hoy
- [ ] Ver **"Notificaciones"** — debe haber al menos 3 (incluyendo la de emergencia sin leer)
- [ ] Verificar que las notificaciones no leídas tienen indicador visual

#### Agendar Nueva Cita
- [ ] Ir a "Nueva Cita"
- [ ] Seleccionar especialidad: **Cardiología**
- [ ] Seleccionar médico: **Dr. Carlos García López**
- [ ] Seleccionar una fecha disponible futura
- [ ] Verificar que solo se muestran horarios activos del médico
- [ ] Completar el motivo y confirmar
- [ ] Verificar que aparece en la lista de citas

#### Gestión de Citas Propias
- [ ] Ver lista de citas — debe mostrar citas pasadas, hoy y futuras con sus estados
- [ ] Verificar que las citas **atendidas** tienen opción de ver historial
- [ ] Cancelar una cita pendiente futura
- [ ] Confirmar que el estado cambia a **cancelada**

#### Historial Médico Personal
- [ ] Ir a "Mi Historial" — debe mostrar los registros médicos previos
- [ ] Ver detalle del control anual registrado ayer
- [ ] Verificar diagnóstico, tratamiento y recomendaciones visibles

#### Orientación Médica
- [ ] Ir al módulo de orientación médica
- [ ] Buscar "dolor de pecho" — debe sugerir **Cardiología** con prioridad **emergencia**
- [ ] Buscar "tristeza y ansiedad" — debe sugerir **Psicología**
- [ ] Probar con "fiebre alta en niños" — debe sugerir **Pediatría** con prioridad **alta**

#### Notificaciones
- [ ] Abrir panel de notificaciones
- [ ] Marcar notificación como leída — debe cambiar el indicador
- [ ] Verificar que la notificación de emergencia (cita de hoy) es la más prominente

---

### 4. Pruebas de Citas (Flujo Completo)

#### Crear cita con horario disponible
1. Login como `paciente@saludplus.pe`
2. Nueva Cita → Cardiología → Dr. García → Fecha futura en lunes
3. Debe mostrarse el horario de lunes mañana (08:00–12:00, 8 cupos)
4. Completar y guardar — debe crear con estado **pendiente**

#### Intentar crear cita en horario inactivo
1. Nueva Cita → Cardiología → Dr. García → Viernes
2. El horario de viernes tarde está **inactivo**
3. Verificar que NO aparece disponible o aparece deshabilitado

#### Cancelar una cita
1. Ver citas futuras → seleccionar una cita **pendiente**
2. Pulsar "Cancelar cita"
3. Confirmar que el estado pasa a **cancelada**
4. Verificar que se genera una notificación de cancelación

#### Confirmar una cita (desde médico/admin)
1. Login como `medico@saludplus.pe`
2. Ver cita pendiente → cambiar estado a **confirmada**
3. Verificar que el paciente recibe notificación de confirmación

#### Verificar cita atendida
1. Login como `medico@saludplus.pe`
2. Buscar cita de Elena Paredes (IAMCEST — ya atendida)
3. Verificar que tiene historial médico registrado
4. Login como `elena.paredes@demo.pe` → ver historial → debe estar visible

---

### 5. Pruebas de Dashboard

#### Cards de estadísticas
- [ ] Login como admin → cards muestran: 15 pacientes, 5 médicos
- [ ] El número de citas del día coincide con las citas en la BD para `CURRENT_DATE`
- [ ] Los estados de las citas se muestran correctamente (pendiente, confirmada, etc.)

#### Tablas y listas
- [ ] Tabla de pacientes: 15 filas, paginación si aplica
- [ ] Tabla de médicos: 5 filas, especialidad visible en cada fila
- [ ] Tabla de citas: estados con colores diferenciados
- [ ] Tabla de historial: registros con diagnóstico legible

#### Filtros
- [ ] Filtrar citas por estado **atendida** — deben aparecer 11
- [ ] Filtrar citas por estado **pendiente** — deben aparecer 8+
- [ ] Filtrar por médico: Dr. García → solo sus citas
- [ ] Filtrar por fecha: hoy → citas de `CURRENT_DATE`

#### Prioridades visuales
- [ ] Las citas con prioridad **emergencia** deben destacar visualmente (color rojo o badge)
- [ ] Las citas de hoy deben estar al tope de la lista
- [ ] Las citas con estado **cancelada** deben mostrarse diferenciadas (tachado o gris)

---

### 6. Pruebas de Validación de Cupos

```sql
-- Ver cupos disponibles por médico y día
SELECT
  p.nombres || ' ' || p.apellidos AS medico,
  h.dia_semana,
  h.hora_inicio,
  h.hora_fin,
  h.cupos,
  h.estado
FROM public.horarios_medicos h
JOIN public.medicos m ON m.id = h.medico_id
JOIN public.perfiles p ON p.id = m.perfil_id
ORDER BY p.apellidos, h.dia_semana;
```

- [ ] Verificar que el Dr. Martínez tiene viernes como **inactivo**
- [ ] Verificar que el Dr. García tiene viernes tarde como **inactivo**
- [ ] Intentar agendar en un horario con cupos = 0 (si el sistema lo soporta)

---

### 7. Pruebas de Roles y Permisos (RLS)

#### Como paciente — NO debe poder:
- [ ] Ver historial médico de otro paciente
- [ ] Ver citas de otro paciente
- [ ] Acceder al panel de administración
- [ ] Modificar datos de otros usuarios

#### Como médico — NO debe poder:
- [ ] Ver historial de pacientes que no le corresponden (según RLS)
- [ ] Acceder a gestión de roles o configuración del sistema

#### Como admin — SÍ debe poder:
- [ ] Ver todos los datos sin restricción
- [ ] Gestionar todos los módulos

---

### 8. Pruebas Responsive

#### Desktop (> 1200px)
- [ ] Menú lateral visible
- [ ] Tablas con todas las columnas
- [ ] Cards en fila horizontal
- [ ] Formularios en dos columnas

#### Tablet (768px – 1199px)
- [ ] Menú colapsable o hamburguesa
- [ ] Tablas con scroll horizontal si hay muchas columnas
- [ ] Cards en dos columnas

#### Móvil (< 768px)
- [ ] Menú hamburguesa funcional
- [ ] Cards en una sola columna
- [ ] Formularios en una columna
- [ ] Botones de acción accesibles con el pulgar
- [ ] Notificaciones visibles en la barra superior

---

### 9. Casos Extremos y Edge Cases

| Escenario | Resultado esperado |
|-----------|-------------------|
| Agendar cita en fecha pasada | Debe bloquearse o mostrar error |
| Registrar DNI duplicado | Error de unicidad |
| Registrar correo duplicado | Error de unicidad |
| Código de paciente duplicado | Error de unicidad |
| Médico sin especialidad | No debe permitirse (NOT NULL) |
| Cita sin paciente | No debe permitirse (FK NOT NULL) |
| Historial en cita no atendida | Verificar que el sistema lo gestiona |
| Horario con hora_fin < hora_inicio | Constraint debe bloquearlo |
| Eliminar especialidad con médico asignado | Debe bloquearse (FK RESTRICT) |

---

### 10. Verificación de Datos con SQL

Ejecuta estas consultas en Supabase SQL Editor para validar la integridad:

```sql
-- Citas de hoy
SELECT p.nombres || ' ' || p.apellidos AS paciente,
       pm.nombres || ' ' || pm.apellidos AS medico,
       c.hora_cita, c.estado, c.prioridad
FROM public.citas c
JOIN public.pacientes pat ON pat.id = c.paciente_id
JOIN public.perfiles p ON p.id = pat.perfil_id
JOIN public.medicos m ON m.id = c.medico_id
JOIN public.perfiles pm ON pm.id = m.perfil_id
WHERE c.fecha_cita = CURRENT_DATE
ORDER BY c.hora_cita;

-- Distribución de citas por estado
SELECT estado, COUNT(*) AS total
FROM public.citas
GROUP BY estado
ORDER BY total DESC;

-- Citas con historial médico
SELECT c.id, c.estado, hm.diagnostico
FROM public.citas c
LEFT JOIN public.historial_medico hm ON hm.cita_id = c.id
WHERE c.estado = 'atendida';

-- Notificaciones no leídas por usuario
SELECT p.nombres, p.apellidos, COUNT(*) AS no_leidas
FROM public.notificaciones n
JOIN public.perfiles p ON p.id = n.perfil_id
WHERE n.leido = false
GROUP BY p.nombres, p.apellidos
ORDER BY no_leidas DESC;

-- Médicos con horarios activos
SELECT pm.nombres || ' ' || pm.apellidos AS medico,
       e.nombre AS especialidad,
       COUNT(h.id) AS horarios_activos
FROM public.medicos m
JOIN public.perfiles pm ON pm.id = m.perfil_id
JOIN public.especialidades e ON e.id = m.especialidad_id
LEFT JOIN public.horarios_medicos h ON h.medico_id = m.id AND h.estado = 'activo'
GROUP BY pm.nombres, pm.apellidos, e.nombre
ORDER BY pm.apellidos;
```

---

## Resumen de Datos Disponibles

| Categoría     | Datos disponibles |
|---------------|-------------------|
| Especialidades| 12 (todas activas) |
| Orientaciones | 15 entradas de síntomas |
| Usuarios      | 21 (1 admin + 5 médicos + 15 pacientes) |
| Médicos       | 5 con especialidades variadas |
| Horarios      | 25 slots (2 inactivos para pruebas) |
| Citas totales | 33 citas |
| → Atendidas   | 11 (con historial médico) |
| → Confirmadas | 4 (incluyendo emergencia de hoy) |
| → Pendientes  | 10 (hoy y futuras) |
| → Canceladas  | 5 |
| → Reprogramadas| 3 |
| Historial     | 11 registros clínicos detallados |
| Notificaciones| ~30 (leídas y no leídas) |
| Auditoría     | 6 registros de ejemplo |

---

## Recomendaciones Finales

1. **Probar en este orden:** admin → médico → paciente para validar cada capa de permisos.
2. **Las citas de hoy** usan `CURRENT_DATE`, por lo que siempre serán actuales sin importar cuándo se ejecute el seed.
3. **Elena Paredes** (IAMCEST) es el caso de prueba más completo: tiene emergencia, historial crítico, notificaciones de alta y control programado.
4. **Carlos Mendoza** (`paciente@saludplus.pe`) tiene el mayor número de citas y es el mejor para probar el dashboard del paciente.
5. **Dr. García** (`medico@saludplus.pe`) tiene la mayor variedad de citas (emergencia, alta, media, pasadas y futuras).
6. Para probar **responsive**, usa las DevTools del navegador (F12 → toggle device toolbar).
7. Para resetear datos, re-ejecuta `demo-data.sql` desde el SQL Editor de Supabase.

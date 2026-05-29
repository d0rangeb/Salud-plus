-- ============================================================
-- SALUD+ — Migración inicial de la base de datos
-- Sistema Web Inteligente de Atención Médica
-- ============================================================

-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLA: roles
-- Define los tipos de usuario del sistema
-- ============================================================
CREATE TABLE IF NOT EXISTS public.roles (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(50)  NOT NULL UNIQUE,
  descripcion TEXT,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.roles IS 'Roles del sistema: admin, medico, paciente';

INSERT INTO public.roles (nombre, descripcion) VALUES
  ('admin',    'Acceso total al sistema, gestión de usuarios y configuración'),
  ('medico',   'Acceso a sus citas, pacientes asignados e historial médico'),
  ('paciente', 'Acceso a sus propias citas, perfil e historial personal');

-- ============================================================
-- TABLA: perfiles
-- Extiende auth.users con datos personales del usuario
-- ============================================================
CREATE TABLE IF NOT EXISTS public.perfiles (
  id               UUID         PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  rol_id           INT          NOT NULL REFERENCES public.roles(id) DEFAULT 3,
  dni              CHAR(8)      NOT NULL UNIQUE,
  nombres          VARCHAR(100) NOT NULL,
  apellidos        VARCHAR(100) NOT NULL,
  email            VARCHAR(150) NOT NULL UNIQUE,
  telefono         VARCHAR(20),
  fecha_nacimiento DATE,
  direccion        TEXT,
  estado           VARCHAR(20)  NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo','inactivo')),
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.perfiles IS 'Perfil extendido del usuario, relacionado con auth.users';
COMMENT ON COLUMN public.perfiles.dni IS 'DNI único de 8 dígitos';

CREATE INDEX IF NOT EXISTS idx_perfiles_dni     ON public.perfiles(dni);
CREATE INDEX IF NOT EXISTS idx_perfiles_email   ON public.perfiles(email);
CREATE INDEX IF NOT EXISTS idx_perfiles_rol_id  ON public.perfiles(rol_id);

-- ============================================================
-- TABLA: pacientes
-- Datos adicionales exclusivos de pacientes
-- ============================================================
CREATE TABLE IF NOT EXISTS public.pacientes (
  id                   UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  perfil_id            UUID         NOT NULL UNIQUE REFERENCES public.perfiles(id) ON DELETE CASCADE,
  codigo_paciente      VARCHAR(20)  NOT NULL UNIQUE,
  contacto_emergencia  VARCHAR(100),
  telefono_emergencia  VARCHAR(20),
  observaciones        TEXT,
  created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.pacientes IS 'Datos complementarios del paciente';
CREATE INDEX IF NOT EXISTS idx_pacientes_perfil_id ON public.pacientes(perfil_id);

-- ============================================================
-- TABLA: especialidades
-- Servicios médicos disponibles en el sistema
-- ============================================================
CREATE TABLE IF NOT EXISTS public.especialidades (
  id          UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre      VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  icono       VARCHAR(50)  DEFAULT 'stethoscope',
  estado      VARCHAR(20)  NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo','inactivo')),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.especialidades IS 'Especialidades médicas disponibles';

-- ============================================================
-- TABLA: medicos
-- Médicos registrados con su especialidad y datos profesionales
-- ============================================================
CREATE TABLE IF NOT EXISTS public.medicos (
  id                UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  perfil_id         UUID         NOT NULL UNIQUE REFERENCES public.perfiles(id) ON DELETE CASCADE,
  especialidad_id   UUID         NOT NULL REFERENCES public.especialidades(id),
  numero_colegiatura VARCHAR(30) NOT NULL UNIQUE,
  experiencia_anios INT          DEFAULT 0 CHECK (experiencia_anios >= 0),
  descripcion       TEXT,
  consultorio       VARCHAR(50),
  estado            VARCHAR(20)  NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo','inactivo')),
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.medicos IS 'Médicos del sistema con su especialidad asignada';
CREATE INDEX IF NOT EXISTS idx_medicos_especialidad ON public.medicos(especialidad_id);
CREATE INDEX IF NOT EXISTS idx_medicos_estado       ON public.medicos(estado);

-- ============================================================
-- TABLA: horarios_medicos
-- Disponibilidad semanal de cada médico
-- ============================================================
CREATE TABLE IF NOT EXISTS public.horarios_medicos (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  medico_id   UUID        NOT NULL REFERENCES public.medicos(id) ON DELETE CASCADE,
  dia_semana  SMALLINT    NOT NULL CHECK (dia_semana BETWEEN 1 AND 7),
  hora_inicio TIME        NOT NULL,
  hora_fin    TIME        NOT NULL,
  cupos       SMALLINT    NOT NULL DEFAULT 10 CHECK (cupos > 0),
  estado      VARCHAR(20) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo','inactivo')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_horas CHECK (hora_fin > hora_inicio)
);

COMMENT ON TABLE public.horarios_medicos IS 'Horarios semanales de atención por médico. dia_semana: 1=Lunes … 7=Domingo';
CREATE INDEX IF NOT EXISTS idx_horarios_medico ON public.horarios_medicos(medico_id);

-- ============================================================
-- TABLA: citas
-- Registro de citas médicas con estado y prioridad
-- ============================================================
CREATE TABLE IF NOT EXISTS public.citas (
  id                   UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  paciente_id          UUID        NOT NULL REFERENCES public.pacientes(id) ON DELETE RESTRICT,
  medico_id            UUID        NOT NULL REFERENCES public.medicos(id) ON DELETE RESTRICT,
  especialidad_id      UUID        NOT NULL REFERENCES public.especialidades(id),
  fecha_cita           DATE        NOT NULL,
  hora_cita            TIME        NOT NULL,
  motivo               TEXT,
  estado               VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                         CHECK (estado IN ('pendiente','confirmada','atendida','cancelada','reprogramada')),
  prioridad            VARCHAR(20) NOT NULL DEFAULT 'media'
                         CHECK (prioridad IN ('baja','media','alta','emergencia')),
  codigo_confirmacion  VARCHAR(20) NOT NULL UNIQUE DEFAULT UPPER(SUBSTRING(md5(random()::TEXT) FROM 1 FOR 8)),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.citas IS 'Citas médicas. estados: pendiente|confirmada|atendida|cancelada|reprogramada';
CREATE INDEX IF NOT EXISTS idx_citas_paciente    ON public.citas(paciente_id);
CREATE INDEX IF NOT EXISTS idx_citas_medico      ON public.citas(medico_id);
CREATE INDEX IF NOT EXISTS idx_citas_fecha       ON public.citas(fecha_cita);
CREATE INDEX IF NOT EXISTS idx_citas_estado      ON public.citas(estado);

-- ============================================================
-- TABLA: historial_medico
-- Registro de atenciones realizadas
-- ============================================================
CREATE TABLE IF NOT EXISTS public.historial_medico (
  id               UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  paciente_id      UUID        NOT NULL REFERENCES public.pacientes(id) ON DELETE RESTRICT,
  cita_id          UUID        REFERENCES public.citas(id) ON DELETE SET NULL,
  medico_id        UUID        NOT NULL REFERENCES public.medicos(id) ON DELETE RESTRICT,
  descripcion      TEXT        NOT NULL,
  diagnostico      TEXT,
  tratamiento      TEXT,
  recomendaciones  TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.historial_medico IS 'Historial clínico del paciente, registrado por el médico';
CREATE INDEX IF NOT EXISTS idx_historial_paciente ON public.historial_medico(paciente_id);
CREATE INDEX IF NOT EXISTS idx_historial_medico   ON public.historial_medico(medico_id);

-- ============================================================
-- TABLA: notificaciones
-- Alertas y mensajes del sistema para cada usuario
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notificaciones (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  perfil_id  UUID        NOT NULL REFERENCES public.perfiles(id) ON DELETE CASCADE,
  titulo     VARCHAR(200) NOT NULL,
  mensaje    TEXT         NOT NULL,
  tipo       VARCHAR(30)  NOT NULL DEFAULT 'sistema'
               CHECK (tipo IN ('cita','alerta','sistema','emergencia')),
  leido      BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.notificaciones IS 'Notificaciones por usuario. tipos: cita|alerta|sistema|emergencia';
CREATE INDEX IF NOT EXISTS idx_notif_perfil ON public.notificaciones(perfil_id);
CREATE INDEX IF NOT EXISTS idx_notif_leido  ON public.notificaciones(leido);

-- ============================================================
-- TABLA: orientaciones_medicas
-- Base de conocimiento para sugerencias de especialidad
-- ============================================================
CREATE TABLE IF NOT EXISTS public.orientaciones_medicas (
  id                   UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  titulo               VARCHAR(200) NOT NULL,
  descripcion          TEXT,
  sintomas_referenciales TEXT,
  especialidad_id      UUID        REFERENCES public.especialidades(id) ON DELETE SET NULL,
  prioridad_sugerida   VARCHAR(20) NOT NULL DEFAULT 'media'
                         CHECK (prioridad_sugerida IN ('baja','media','alta','emergencia')),
  estado               VARCHAR(20) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo','inactivo')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.orientaciones_medicas IS 'Guías de orientación que mapean síntomas a especialidades sugeridas';

-- ============================================================
-- TABLA: auditoria
-- Log de acciones realizadas en el sistema
-- ============================================================
CREATE TABLE IF NOT EXISTS public.auditoria (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id      UUID        REFERENCES public.perfiles(id) ON DELETE SET NULL,
  accion          VARCHAR(100) NOT NULL,
  tabla_afectada  VARCHAR(100),
  registro_id     TEXT,
  datos           JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.auditoria IS 'Registro de auditoría de cambios importantes en el sistema';
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON public.auditoria(usuario_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_tabla   ON public.auditoria(tabla_afectada);

-- ============================================================
-- TRIGGERS: updated_at automático
-- ============================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_perfiles_updated_at          BEFORE UPDATE ON public.perfiles           FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_pacientes_updated_at         BEFORE UPDATE ON public.pacientes          FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_especialidades_updated_at    BEFORE UPDATE ON public.especialidades     FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_medicos_updated_at           BEFORE UPDATE ON public.medicos            FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_horarios_updated_at          BEFORE UPDATE ON public.horarios_medicos   FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_citas_updated_at             BEFORE UPDATE ON public.citas              FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_historial_updated_at         BEFORE UPDATE ON public.historial_medico   FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_orientaciones_updated_at     BEFORE UPDATE ON public.orientaciones_medicas FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- FUNCIÓN: crear perfil automáticamente al registrarse
-- Se ejecuta desde un trigger en auth.users de Supabase
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Solo crea el perfil si viene metadata
  IF NEW.raw_user_meta_data IS NOT NULL THEN
    INSERT INTO public.perfiles (id, rol_id, dni, nombres, apellidos, email)
    VALUES (
      NEW.id,
      COALESCE((NEW.raw_user_meta_data->>'rol_id')::INT, 3),
      COALESCE(NEW.raw_user_meta_data->>'dni', '00000000'),
      COALESCE(NEW.raw_user_meta_data->>'nombres', 'Nuevo'),
      COALESCE(NEW.raw_user_meta_data->>'apellidos', 'Usuario'),
      NEW.email
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.perfiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pacientes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.especialidades      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.horarios_medicos    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citas               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historial_medico    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificaciones      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orientaciones_medicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auditoria           ENABLE ROW LEVEL SECURITY;

-- Función helper: obtener el rol del usuario actual
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT r.nombre
  FROM public.perfiles p
  JOIN public.roles r ON r.id = p.rol_id
  WHERE p.id = auth.uid()
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- --- PERFILES ---
CREATE POLICY "Perfil propio: lectura"    ON public.perfiles FOR SELECT USING (id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "Perfil propio: actualizar" ON public.perfiles FOR UPDATE USING (id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "Admin: insertar perfil"    ON public.perfiles FOR INSERT WITH CHECK (public.get_my_role() = 'admin' OR id = auth.uid());
CREATE POLICY "Admin: eliminar perfil"    ON public.perfiles FOR DELETE USING (public.get_my_role() = 'admin');

-- --- PACIENTES ---
CREATE POLICY "Paciente propio: lectura"    ON public.pacientes FOR SELECT USING (perfil_id = auth.uid() OR public.get_my_role() IN ('admin','medico'));
CREATE POLICY "Paciente propio: actualizar" ON public.pacientes FOR UPDATE USING (perfil_id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "Admin/self: insertar"        ON public.pacientes FOR INSERT WITH CHECK (perfil_id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "Admin: eliminar paciente"    ON public.pacientes FOR DELETE USING (public.get_my_role() = 'admin');

-- --- ESPECIALIDADES (lectura pública autenticada) ---
CREATE POLICY "Lectura autenticada"  ON public.especialidades FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin: gestionar"     ON public.especialidades FOR ALL USING (public.get_my_role() = 'admin');

-- --- MÉDICOS ---
CREATE POLICY "Lectura autenticada médicos" ON public.medicos FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin: gestionar médicos"    ON public.medicos FOR ALL USING (public.get_my_role() = 'admin');

-- --- HORARIOS ---
CREATE POLICY "Lectura autenticada horarios" ON public.horarios_medicos FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin: gestionar horarios"    ON public.horarios_medicos FOR ALL USING (public.get_my_role() = 'admin');

-- --- CITAS ---
CREATE POLICY "Citas propias: paciente"    ON public.citas FOR SELECT USING (
  paciente_id IN (SELECT id FROM public.pacientes WHERE perfil_id = auth.uid())
  OR public.get_my_role() IN ('admin','medico')
);
CREATE POLICY "Paciente: crear cita"       ON public.citas FOR INSERT WITH CHECK (
  paciente_id IN (SELECT id FROM public.pacientes WHERE perfil_id = auth.uid())
  OR public.get_my_role() = 'admin'
);
CREATE POLICY "Paciente/admin: actualizar" ON public.citas FOR UPDATE USING (
  paciente_id IN (SELECT id FROM public.pacientes WHERE perfil_id = auth.uid())
  OR public.get_my_role() IN ('admin','medico')
);

-- --- HISTORIAL MÉDICO ---
CREATE POLICY "Historial propio: paciente" ON public.historial_medico FOR SELECT USING (
  paciente_id IN (SELECT id FROM public.pacientes WHERE perfil_id = auth.uid())
  OR public.get_my_role() IN ('admin','medico')
);
CREATE POLICY "Médico/admin: registrar"    ON public.historial_medico FOR INSERT WITH CHECK (public.get_my_role() IN ('admin','medico'));
CREATE POLICY "Médico/admin: actualizar"   ON public.historial_medico FOR UPDATE USING (public.get_my_role() IN ('admin','medico'));

-- --- NOTIFICACIONES ---
CREATE POLICY "Notif propias: lectura"    ON public.notificaciones FOR SELECT USING (perfil_id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "Sistema: insertar notif"   ON public.notificaciones FOR INSERT WITH CHECK (public.get_my_role() IN ('admin','medico') OR perfil_id = auth.uid());
CREATE POLICY "Notif propia: actualizar"  ON public.notificaciones FOR UPDATE USING (perfil_id = auth.uid() OR public.get_my_role() = 'admin');

-- --- ORIENTACIONES ---
CREATE POLICY "Orientaciones: lectura"  ON public.orientaciones_medicas FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin: gestionar orient" ON public.orientaciones_medicas FOR ALL USING (public.get_my_role() = 'admin');

-- --- AUDITORÍA ---
CREATE POLICY "Admin: ver auditoría" ON public.auditoria FOR SELECT USING (public.get_my_role() = 'admin');
CREATE POLICY "Sistema: insertar auditoría" ON public.auditoria FOR INSERT WITH CHECK (true);

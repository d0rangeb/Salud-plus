-- ============================================================
-- SALUD+ — Seed de datos base del sistema
-- Ejecutar DESPUÉS de 001_init.sql
-- ============================================================
-- Este archivo contiene los datos que deben existir siempre:
--   - Especialidades médicas
--   - Orientaciones médicas
--
-- Para datos de prueba completos (usuarios, médicos, citas, etc.)
-- ejecuta también: supabase/demo-data.sql
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ESPECIALIDADES
-- ============================================================
INSERT INTO public.especialidades (id, nombre, descripcion, icono, estado) VALUES
  ('11111111-0000-0000-0000-000000000001','Medicina General',
   'Atención primaria y preventiva para todas las edades','stethoscope','activo'),
  ('11111111-0000-0000-0000-000000000002','Pediatría',
   'Atención médica para niños y adolescentes hasta 18 años','baby','activo'),
  ('11111111-0000-0000-0000-000000000003','Cardiología',
   'Diagnóstico y tratamiento de enfermedades del corazón','heart-pulse','activo'),
  ('11111111-0000-0000-0000-000000000004','Dermatología',
   'Tratamiento de enfermedades de la piel, cabello y uñas','person-rays','activo'),
  ('11111111-0000-0000-0000-000000000005','Odontología',
   'Salud bucal, tratamientos dentales y ortodoncia','tooth','activo'),
  ('11111111-0000-0000-0000-000000000006','Psicología',
   'Apoyo emocional, terapia cognitiva y salud mental','brain','activo'),
  ('11111111-0000-0000-0000-000000000007','Emergencias',
   'Atención de urgencias y casos de alta prioridad','truck-medical','activo'),
  ('11111111-0000-0000-0000-000000000008','Ginecología',
   'Salud reproductiva y atención a la mujer','venus','activo'),
  ('11111111-0000-0000-0000-000000000009','Traumatología',
   'Lesiones del sistema músculo-esquelético','bone','activo'),
  ('11111111-0000-0000-0000-000000000010','Neurología',
   'Diagnóstico y tratamiento del sistema nervioso','brain','activo'),
  ('11111111-0000-0000-0000-000000000011','Oftalmología',
   'Salud visual y enfermedades de los ojos','eye','activo'),
  ('11111111-0000-0000-0000-000000000012','Gastroenterología',
   'Enfermedades del sistema digestivo','stomach','activo')
ON CONFLICT (id) DO UPDATE SET
  nombre      = EXCLUDED.nombre,
  descripcion = EXCLUDED.descripcion,
  icono       = EXCLUDED.icono,
  estado      = EXCLUDED.estado;

-- ============================================================
-- ORIENTACIONES MÉDICAS
-- ============================================================
INSERT INTO public.orientaciones_medicas
  (titulo, descripcion, sintomas_referenciales, especialidad_id, prioridad_sugerida, estado)
VALUES
  ('Dolor en el pecho',
   'Posible problema cardíaco que requiere evaluación inmediata.',
   'opresión en el pecho, dolor irradiado al brazo, falta de aire, sudoración fría, palpitaciones',
   '11111111-0000-0000-0000-000000000003','emergencia','activo'),

  ('Fiebre alta en niños',
   'Evaluación pediátrica urgente cuando la fiebre supera 38.5 °C.',
   'fiebre mayor a 38.5°C, llanto persistente, irritabilidad, falta de apetito',
   '11111111-0000-0000-0000-000000000002','alta','activo'),

  ('Dolor de cabeza persistente',
   'Cefalea intensa o frecuente que puede requerir evaluación neurológica.',
   'dolor de cabeza intenso, mareos, náuseas, vómitos, visión borrosa',
   '11111111-0000-0000-0000-000000000010','media','activo'),

  ('Erupciones en la piel',
   'Cambios en la piel que requieren evaluación dermatológica.',
   'sarpullido, picazón, manchas rojizas, urticaria, descamación',
   '11111111-0000-0000-0000-000000000004','media','activo'),

  ('Dolor de muelas o encías',
   'Problemas dentales que requieren atención odontológica.',
   'dolor dental intenso, hinchazón de encías, sensibilidad al frío o calor',
   '11111111-0000-0000-0000-000000000005','media','activo'),

  ('Tristeza prolongada y ansiedad',
   'Síntomas emocionales que requieren apoyo psicológico profesional.',
   'tristeza persistente, ansiedad, insomnio, falta de motivación, irritabilidad',
   '11111111-0000-0000-0000-000000000006','media','activo'),

  ('Malestar general sin causa aparente',
   'Síntomas inespecíficos que requieren consulta de medicina general.',
   'cansancio, fatiga, fiebre leve, malestar general, pérdida de apetito',
   '11111111-0000-0000-0000-000000000001','baja','activo'),

  ('Dolor abdominal',
   'Dolor en el área abdominal que puede indicar problemas digestivos.',
   'dolor estomacal, acidez, náuseas, diarrea, vómitos, distensión abdominal',
   '11111111-0000-0000-0000-000000000012','media','activo'),

  ('Problemas de visión',
   'Cambios visuales que requieren evaluación oftalmológica.',
   'visión borrosa, ojos rojos, lagrimeo excesivo, dolor ocular',
   '11111111-0000-0000-0000-000000000011','media','activo'),

  ('Golpe, torcedura o fractura',
   'Lesiones del sistema músculo-esquelético que requieren traumatología.',
   'dolor al mover la extremidad, hinchazón, moretón, dificultad para caminar',
   '11111111-0000-0000-0000-000000000009','alta','activo'),

  ('Sangrado o herida grave',
   'Situación de emergencia médica que requiere atención inmediata.',
   'sangrado abundante, pérdida de conciencia, herida abierta profunda',
   '11111111-0000-0000-0000-000000000007','emergencia','activo'),

  ('Problemas menstruales',
   'Alteraciones en el ciclo menstrual que requieren evaluación ginecológica.',
   'dolor menstrual intenso, irregularidades del ciclo, sangrado excesivo',
   '11111111-0000-0000-0000-000000000008','media','activo'),

  ('Dificultad para respirar',
   'Disnea o problemas respiratorios que requieren atención urgente.',
   'falta de aire, respiración rápida, silbidos al respirar, tos persistente',
   '11111111-0000-0000-0000-000000000007','emergencia','activo'),

  ('Presión arterial alta',
   'Hipertensión arterial que debe ser evaluada y controlada.',
   'dolor de cabeza, zumbido en los oídos, visión borrosa, rubor facial',
   '11111111-0000-0000-0000-000000000003','alta','activo'),

  ('Dolor muscular generalizado',
   'Mialgia generalizada o dolor muscular que requiere evaluación.',
   'dolor muscular difuso, rigidez, fatiga, debilidad muscular',
   '11111111-0000-0000-0000-000000000009','baja','activo')
ON CONFLICT DO NOTHING;

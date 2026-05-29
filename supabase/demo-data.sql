-- ============================================================
-- SALUD+ — Datos de prueba completos v2.0
-- ============================================================
-- INSTRUCCIONES DE USO:
--   1. Abre el SQL Editor en Supabase Dashboard
--   2. Ejecuta 001_init.sql primero (si aún no lo hiciste)
--   3. Ejecuta este archivo completo
--   4. Los usuarios auth deben crearse VÍA ESTE SCRIPT
--      (se insertan directamente en auth.users)
-- ============================================================
-- USUARIOS DEMO:
--   admin@saludplus.pe    / Demo123456  (admin)
--   medico@saludplus.pe   / Demo123456  (médico - Cardiología)
--   paciente@saludplus.pe / Demo123456  (paciente)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- LIMPIEZA (orden inverso a las FK)
-- ============================================================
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
   'Enfermedades del sistema digestivo','stomach','activo');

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
   'fiebre mayor a 38.5°C, llanto persistente, irritabilidad, falta de apetito, convulsiones',
   '11111111-0000-0000-0000-000000000002','alta','activo'),

  ('Dolor de cabeza persistente',
   'Cefalea intensa o frecuente que puede requerir evaluación neurológica.',
   'dolor de cabeza intenso, mareos, náuseas, vómitos, visión borrosa, sensibilidad a la luz',
   '11111111-0000-0000-0000-000000000010','media','activo'),

  ('Erupciones en la piel',
   'Cambios en la piel que requieren evaluación dermatológica.',
   'sarpullido, picazón, manchas rojizas, urticaria, descamación, heridas que no cicatrizan',
   '11111111-0000-0000-0000-000000000004','media','activo'),

  ('Dolor de muelas o encías',
   'Problemas dentales que requieren atención odontológica.',
   'dolor dental intenso, hinchazón de encías, sensibilidad al frío o calor, sangrado de encías',
   '11111111-0000-0000-0000-000000000005','media','activo'),

  ('Tristeza prolongada y ansiedad',
   'Síntomas emocionales que requieren apoyo psicológico profesional.',
   'tristeza persistente, ansiedad, insomnio, falta de motivación, irritabilidad, llanto sin causa',
   '11111111-0000-0000-0000-000000000006','media','activo'),

  ('Malestar general sin causa aparente',
   'Síntomas inespecíficos que requieren consulta de medicina general.',
   'cansancio, fatiga, fiebre leve, malestar general, pérdida de apetito, escalofríos',
   '11111111-0000-0000-0000-000000000001','baja','activo'),

  ('Dolor abdominal',
   'Dolor en el área abdominal que puede indicar problemas digestivos.',
   'dolor estomacal, acidez, náuseas, diarrea, vómitos, distensión abdominal, estreñimiento',
   '11111111-0000-0000-0000-000000000012','media','activo'),

  ('Problemas de visión',
   'Cambios visuales que requieren evaluación oftalmológica.',
   'visión borrosa, ojos rojos, lagrimeo excesivo, dolor ocular, destellos, manchas en la vista',
   '11111111-0000-0000-0000-000000000011','media','activo'),

  ('Golpe, torcedura o fractura',
   'Lesiones del sistema músculo-esquelético que requieren traumatología.',
   'dolor al mover la extremidad, hinchazón, moretón, deformidad, dificultad para caminar',
   '11111111-0000-0000-0000-000000000009','alta','activo'),

  ('Sangrado o herida grave',
   'Situación de emergencia médica que requiere atención inmediata.',
   'sangrado abundante, pérdida de conciencia, herida abierta profunda, shock hemorrágico',
   '11111111-0000-0000-0000-000000000007','emergencia','activo'),

  ('Problemas menstruales',
   'Alteraciones en el ciclo menstrual que requieren evaluación ginecológica.',
   'dolor menstrual intenso, irregularidades del ciclo, sangrado excesivo, flujo anormal',
   '11111111-0000-0000-0000-000000000008','media','activo'),

  ('Dificultad para respirar',
   'Disnea o problemas respiratorios que requieren atención urgente.',
   'falta de aire, respiración rápida, silbidos al respirar, tos persistente, cianosis',
   '11111111-0000-0000-0000-000000000007','emergencia','activo'),

  ('Presión arterial alta',
   'Hipertensión arterial que debe ser evaluada y controlada.',
   'dolor de cabeza, zumbido en los oídos, visión borrosa, rubor facial, palpitaciones',
   '11111111-0000-0000-0000-000000000003','alta','activo'),

  ('Dolor muscular generalizado',
   'Mialgia generalizada o dolor muscular que requiere evaluación.',
   'dolor muscular difuso, rigidez, fatiga, debilidad muscular, dolor al tacto',
   '11111111-0000-0000-0000-000000000009','baja','activo');

-- ============================================================
-- AUTH USERS
-- Se insertan directamente para el entorno demo.
-- Trigger deshabilitado para controlar perfiles manualmente.
-- ============================================================

INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change
) VALUES
-- ADMIN
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'admin@saludplus.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '180 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":1,"nombres":"Sistema","apellidos":"Administrador","dni":"10000001"}'::jsonb,
 '','','',''),
-- MÉDICO 1 (cuenta demo principal)
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'medico@saludplus.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '120 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":2,"nombres":"Carlos","apellidos":"García López","dni":"20000001"}'::jsonb,
 '','','',''),
-- MÉDICO 2
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b02',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'dra.torres@saludplus.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '110 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":2,"nombres":"Ana","apellidos":"Torres Vega","dni":"20000002"}'::jsonb,
 '','','',''),
-- MÉDICO 3
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b03',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'dr.martinez@saludplus.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '95 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":2,"nombres":"Roberto","apellidos":"Martínez Díaz","dni":"20000003"}'::jsonb,
 '','','',''),
-- MÉDICO 4
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b04',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'dra.flores@saludplus.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '90 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":2,"nombres":"Carmen","apellidos":"Flores Quispe","dni":"20000004"}'::jsonb,
 '','','',''),
-- MÉDICO 5
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b05',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'dr.chavez@saludplus.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '85 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":2,"nombres":"Miguel","apellidos":"Chávez Romero","dni":"20000005"}'::jsonb,
 '','','',''),
-- PACIENTE 1 (cuenta demo principal)
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c01',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'paciente@saludplus.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '60 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Carlos","apellidos":"Mendoza Rojas","dni":"30000001"}'::jsonb,
 '','','',''),
-- PACIENTE 2
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c02',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'maria.lopez@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '55 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"María","apellidos":"López Huamán","dni":"30000002"}'::jsonb,
 '','','',''),
-- PACIENTE 3
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c03',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'pedro.quispe@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '50 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Pedro","apellidos":"Quispe Flores","dni":"30000003"}'::jsonb,
 '','','',''),
-- PACIENTE 4
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c04',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'lucia.vargas@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '48 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Lucía","apellidos":"Vargas Reyes","dni":"30000004"}'::jsonb,
 '','','',''),
-- PACIENTE 5
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c05',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'rosa.mamani@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '45 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Rosa","apellidos":"Mamani Ccopa","dni":"30000005"}'::jsonb,
 '','','',''),
-- PACIENTE 6
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c06',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'jose.huanca@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '42 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"José","apellidos":"Huanca Torres","dni":"30000006"}'::jsonb,
 '','','',''),
-- PACIENTE 7
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c07',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'ana.ramos@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '40 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Ana","apellidos":"Ramos Sifuentes","dni":"30000007"}'::jsonb,
 '','','',''),
-- PACIENTE 8
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c08',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'luis.gutierrez@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '38 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Luis","apellidos":"Gutiérrez Palomino","dni":"30000008"}'::jsonb,
 '','','',''),
-- PACIENTE 9
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c09',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'sofia.castro@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '35 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Sofía","apellidos":"Castro Ríos","dni":"30000009"}'::jsonb,
 '','','',''),
-- PACIENTE 10
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c10',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'diego.morales@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '32 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Diego","apellidos":"Morales Estrada","dni":"30000010"}'::jsonb,
 '','','',''),
-- PACIENTE 11
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'patricia.silva@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '30 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Patricia","apellidos":"Silva Mondragón","dni":"30000011"}'::jsonb,
 '','','',''),
-- PACIENTE 12
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c12',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'juan.herrera@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '28 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Juan","apellidos":"Herrera Campos","dni":"30000012"}'::jsonb,
 '','','',''),
-- PACIENTE 13
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c13',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'elena.paredes@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '25 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Elena","apellidos":"Paredes Vásquez","dni":"30000013"}'::jsonb,
 '','','',''),
-- PACIENTE 14
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c14',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'marco.delgado@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '22 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Marco","apellidos":"Delgado Arenas","dni":"30000014"}'::jsonb,
 '','','',''),
-- PACIENTE 15
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c15',
 '00000000-0000-0000-0000-000000000000',
 'authenticated','authenticated',
 'carmen.sanchez@demo.pe',
 crypt('Demo123456', gen_salt('bf')),
 NOW(), NOW() - INTERVAL '20 days', NOW(),
 '{"provider":"email","providers":["email"]}'::jsonb,
 '{"rol_id":3,"nombres":"Carmen","apellidos":"Sánchez Fuentes","dni":"30000015"}'::jsonb,
 '','','','');

-- ============================================================
-- PERFILES
-- ON CONFLICT porque el trigger trg_on_auth_user_created ya creó
-- una fila mínima al insertar en auth.users; aquí la completamos.
-- ============================================================
INSERT INTO public.perfiles
  (id, rol_id, dni, nombres, apellidos, email, telefono, fecha_nacimiento, direccion, estado)
VALUES
-- Admin
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',1,
 '10000001','Sistema','Administrador',
 'admin@saludplus.pe','01-2345678','1980-01-01',
 'Av. Salaverry 1234, Jesús María, Lima','activo'),
-- Médicos
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01',2,
 '20000001','Carlos','García López',
 'medico@saludplus.pe','987654001','1978-03-15',
 'Av. Arequipa 2567, Lince, Lima','activo'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b02',2,
 '20000002','Ana','Torres Vega',
 'dra.torres@saludplus.pe','987654002','1982-07-22',
 'Av. Javier Prado 890, San Isidro, Lima','activo'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b03',2,
 '20000003','Roberto','Martínez Díaz',
 'dr.martinez@saludplus.pe','987654003','1975-11-08',
 'Jr. Cusco 456, Miraflores, Lima','activo'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b04',2,
 '20000004','Carmen','Flores Quispe',
 'dra.flores@saludplus.pe','987654004','1985-04-30',
 'Av. Brasil 789, Pueblo Libre, Lima','activo'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b05',2,
 '20000005','Miguel','Chávez Romero',
 'dr.chavez@saludplus.pe','987654005','1979-09-12',
 'Calle Los Pinos 321, San Borja, Lima','activo'),
-- Pacientes
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c01',3,
 '30000001','Carlos','Mendoza Rojas',
 'paciente@saludplus.pe','987001001','1990-03-10',
 'Jr. Lima 234, Cercado de Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c02',3,
 '30000002','María','López Huamán',
 'maria.lopez@demo.pe','987001002','1985-07-22',
 'Av. Colonial 567, Breña, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c03',3,
 '30000003','Pedro','Quispe Flores',
 'pedro.quispe@demo.pe','987001003','1995-11-05',
 'Jr. Huallaga 890, Cercado de Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c04',3,
 '30000004','Lucía','Vargas Reyes',
 'lucia.vargas@demo.pe','987001004','1988-02-14',
 'Calle Mariscal 123, Chorrillos, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c05',3,
 '30000005','Rosa','Mamani Ccopa',
 'rosa.mamani@demo.pe','987001005','1975-06-30',
 'Av. Pachacútec 456, Villa El Salvador, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c06',3,
 '30000006','José','Huanca Torres',
 'jose.huanca@demo.pe','987001006','1982-09-18',
 'Av. Túpac Amaru 789, Comas, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c07',3,
 '30000007','Ana','Ramos Sifuentes',
 'ana.ramos@demo.pe','987001007','1993-12-25',
 'Jr. Tacna 234, San Juan de Lurigancho, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c08',3,
 '30000008','Luis','Gutiérrez Palomino',
 'luis.gutierrez@demo.pe','987001008','1969-04-07',
 'Av. Próceres 567, San Juan de Lurigancho, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c09',3,
 '30000009','Sofía','Castro Ríos',
 'sofia.castro@demo.pe','987001009','1998-08-19',
 'Av. Alfredo Mendiola 890, Los Olivos, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c10',3,
 '30000010','Diego','Morales Estrada',
 'diego.morales@demo.pe','987001010','1987-01-03',
 'Jr. Cusco 123, Ate, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11',3,
 '30000011','Patricia','Silva Mondragón',
 'patricia.silva@demo.pe','987001011','1972-05-16',
 'Av. Las Torres 456, San Martín de Porres, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c12',3,
 '30000012','Juan','Herrera Campos',
 'juan.herrera@demo.pe','987001012','1991-10-28',
 'Jr. Junín 789, Rímac, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c13',3,
 '30000013','Elena','Paredes Vásquez',
 'elena.paredes@demo.pe','987001013','1983-03-11',
 'Av. Separadora Industrial 234, Ate, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c14',3,
 '30000014','Marco','Delgado Arenas',
 'marco.delgado@demo.pe','987001014','1977-07-04',
 'Calle Real 567, La Molina, Lima','activo'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c15',3,
 '30000015','Carmen','Sánchez Fuentes',
 'carmen.sanchez@demo.pe','987001015','1965-12-20',
 'Av. Bolognesi 890, Barranco, Lima','activo')
ON CONFLICT (id) DO UPDATE SET
  rol_id           = EXCLUDED.rol_id,
  dni              = EXCLUDED.dni,
  nombres          = EXCLUDED.nombres,
  apellidos        = EXCLUDED.apellidos,
  email            = EXCLUDED.email,
  telefono         = EXCLUDED.telefono,
  fecha_nacimiento = EXCLUDED.fecha_nacimiento,
  direccion        = EXCLUDED.direccion,
  estado           = EXCLUDED.estado;

-- ============================================================
-- PACIENTES
-- ============================================================
INSERT INTO public.pacientes
  (id, perfil_id, codigo_paciente, contacto_emergencia, telefono_emergencia, observaciones)
VALUES
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e01',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c01',
 'PAC-0001','Ana Mendoza (esposa)','987002001',
 'Paciente con hipertensión arterial controlada. Alérgico a penicilina.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e02',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c02',
 'PAC-0002','Jorge López (esposo)','987002002',
 'Sin alergias conocidas. Antecedente de anemia. Gestante en primer trimestre.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e03',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c03',
 'PAC-0003','Carmen Quispe (madre)','987002003',
 'Paciente joven. Sin antecedentes relevantes. Asma leve controlada.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e04',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c04',
 'PAC-0004','Mario Vargas (padre)','987002004',
 'Diabetes tipo 2 en tratamiento. Control glucémico regular.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e05',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c05',
 'PAC-0005','Juan Mamani (hijo)','987002005',
 'Hipertensión arterial. Tratamiento con enalapril 10mg. Control mensual.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e06',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c06',
 'PAC-0006','María Huanca (esposa)','987002006',
 'Lumbalgia crónica. Sobrepeso. Fisioterapia recomendada.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e07',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c07',
 'PAC-0007','Roberto Ramos (padre)','987002007',
 'Sin antecedentes patológicos relevantes. Control periódico.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e08',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c08',
 'PAC-0008','Norma Gutiérrez (esposa)','987002008',
 'Artritis reumatoide en tratamiento con metotrexato. Control mensual.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e09',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c09',
 'PAC-0009','Verónica Castro (madre)','987002009',
 'Trastorno de ansiedad generalizada. Tratamiento psicológico activo.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e10',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c10',
 'PAC-0010','Beatriz Morales (madre)','987002010',
 'Sin alergias. Hipotiroidismo controlado con levotiroxina.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11',
 'PAC-0011','Ricardo Silva (esposo)','987002011',
 'Osteoporosis. Suplementación con calcio y vitamina D.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e12',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c12',
 'PAC-0012','Susana Herrera (madre)','987002012',
 'Sin antecedentes relevantes. Vacunas al día.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e13',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c13',
 'PAC-0013','Carlos Paredes (esposo)','987002013',
 'Migraña recurrente. Tratamiento profiláctico con topiramato.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e14',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c14',
 'PAC-0014','Silvia Delgado (esposa)','987002014',
 'Cardiopatía isquémica. Control cardiológico trimestral.'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e15',
 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c15',
 'PAC-0015','Pedro Sánchez (hijo)','987002015',
 'EPOC leve. No fumadora actualmente. Control semestral.');

-- ============================================================
-- MÉDICOS
-- ============================================================
INSERT INTO public.medicos
  (id, perfil_id, especialidad_id, numero_colegiatura,
   experiencia_anios, descripcion, consultorio, estado)
VALUES
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01',
 '11111111-0000-0000-0000-000000000003',
 'CMP-45213',15,
 'Cardiólogo intervencionista con 15 años de experiencia. '
 'Especialista en arritmias y cardiopatía isquémica. '
 'Formación en Hospital Rebagliati y Hospital Clínic de Barcelona.',
 'Consultorio 201','activo'),

('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b02',
 '11111111-0000-0000-0000-000000000001',
 'CMP-67891',10,
 'Médica de atención primaria con enfoque en medicina preventiva y '
 'salud familiar. Diplomada en Gestión de Salud Pública (UPCH).',
 'Consultorio 105','activo'),

('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b03',
 '11111111-0000-0000-0000-000000000002',
 'CMP-32105',18,
 'Pediatra con subespecialidad en neonatología y enfermedades '
 'respiratorias pediátricas. Formación en Instituto Nacional de '
 'Salud del Niño San Borja.',
 'Consultorio 102','activo'),

('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',
 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b04',
 '11111111-0000-0000-0000-000000000006',
 'CPP-58762',8,
 'Psicóloga clínica especialista en terapia cognitivo-conductual. '
 'Experta en trastornos de ansiedad, depresión y trauma. '
 'Certificada en EMDR.',
 'Consultorio 305','activo'),

('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',
 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b05',
 '11111111-0000-0000-0000-000000000009',
 'CMP-71943',12,
 'Traumatólogo ortopedista con experiencia en cirugía artroscópica '
 'y reemplazos articulares. Fellow en Hospital for Special Surgery, '
 'Nueva York.',
 'Consultorio 210','activo');

-- ============================================================
-- HORARIOS MÉDICOS
-- dia_semana: 1=Lunes, 2=Martes, 3=Miércoles, 4=Jueves, 5=Viernes
-- ============================================================
INSERT INTO public.horarios_medicos
  (medico_id, dia_semana, hora_inicio, hora_fin, cupos, estado)
VALUES
-- Dr. García (Cardiología) - Lun/Mar/Jue mañana, Mié/Vie tarde
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',1,'08:00','12:00',8,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',2,'08:00','12:00',8,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',3,'14:00','18:00',6,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',4,'08:00','12:00',8,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',5,'14:00','18:00',4,'inactivo'), -- inactivo para pruebas

-- Dra. Torres (Medicina General) - Lun a Vie mañana
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',1,'09:00','13:00',12,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',2,'09:00','13:00',12,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',3,'09:00','13:00',12,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',4,'15:00','19:00',8,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',5,'09:00','13:00',10,'activo'),

-- Dr. Martínez (Pediatría) - Lun/Mar/Jue/Vie mañana, Mié tarde
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',1,'08:00','12:00',10,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',2,'08:00','12:00',10,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',3,'14:00','17:00',6,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',4,'08:00','12:00',10,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',5,'08:00','12:00',8,'inactivo'), -- inactivo para pruebas

-- Dra. Flores (Psicología) - Mar/Mié/Jue tarde, Vie mañana
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',2,'15:00','19:00',6,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',3,'15:00','19:00',6,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',4,'15:00','19:00',6,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',5,'09:00','13:00',4,'activo'),

-- Dr. Chávez (Traumatología) - Lun/Mié/Vie mañana, Mar/Jue tarde
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',1,'08:00','12:00',8,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',2,'13:00','17:00',6,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',3,'08:00','12:00',8,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',4,'13:00','17:00',6,'activo'),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',5,'08:00','12:00',6,'activo');

-- ============================================================
-- CITAS (33 citas con variedad de estados, prioridades y fechas)
-- ============================================================
INSERT INTO public.citas
  (id, paciente_id, medico_id, especialidad_id,
   fecha_cita, hora_cita, motivo, estado, prioridad, codigo_confirmacion)
VALUES
-- === PASADAS - ATENDIDAS (con historial médico) ===
('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f001',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e01',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE-24,'09:00','Control cardiológico trimestral - revisión de presión arterial',
 'atendida','media','SP000001'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f002',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e02',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 '11111111-0000-0000-0000-000000000001',
 CURRENT_DATE-22,'10:00','Consulta por cansancio excesivo y fatiga generalizada',
 'atendida','baja','SP000002'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f003',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e03',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 '11111111-0000-0000-0000-000000000002',
 CURRENT_DATE-20,'08:30','Control pediátrico - fiebre de 38.7°C por 3 días',
 'atendida','alta','SP000003'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f005',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e05',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',
 '11111111-0000-0000-0000-000000000006',
 CURRENT_DATE-16,'16:00','Primera sesión de terapia psicológica - ansiedad y estrés laboral',
 'atendida','media','SP000005'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f006',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e06',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 '11111111-0000-0000-0000-000000000001',
 CURRENT_DATE-14,'09:30','Revisión de exámenes de laboratorio - glucosa y colesterol',
 'atendida','baja','SP000006'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f008',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e08',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 '11111111-0000-0000-0000-000000000002',
 CURRENT_DATE-10,'08:00','Control pediátrico mensual - revisión de hija de 5 años',
 'atendida','media','SP000008'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f010',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e10',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',
 '11111111-0000-0000-0000-000000000006',
 CURRENT_DATE-7,'15:30','Sesión de terapia - manejo de estrés y técnicas de relajación',
 'atendida','baja','SP000010'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f011',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',
 '11111111-0000-0000-0000-000000000009',
 CURRENT_DATE-6,'08:30','Dolor e inflamación en rodilla derecha - posible meniscopatía',
 'atendida','alta','SP000011'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f013',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e13',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE-4,'09:00','EMERGENCIA: Dolor torácico intenso con irradiación al brazo izquierdo',
 'atendida','emergencia','SP000013'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f014',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e14',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 '11111111-0000-0000-0000-000000000002',
 CURRENT_DATE-3,'10:00','Control de crecimiento y desarrollo - niño de 8 años',
 'atendida','media','SP000014'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f016',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e01',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 '11111111-0000-0000-0000-000000000001',
 CURRENT_DATE-1,'09:00','Control anual - chequeo general completo',
 'atendida','media','SP000016'),

-- === PASADAS - CANCELADAS ===
('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f004',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e04',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE-18,'08:00','Control de presión arterial y ajuste de medicación',
 'cancelada','media','SP000004'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f007',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e07',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',
 '11111111-0000-0000-0000-000000000009',
 CURRENT_DATE-12,'13:00','Dolor muscular en pierna derecha post-ejercicio',
 'cancelada','alta','SP000007'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f012',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e12',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 '11111111-0000-0000-0000-000000000001',
 CURRENT_DATE-5,'11:00','Consulta por resfriado persistente mayor a 7 días',
 'cancelada','media','SP000012'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f017',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e02',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE-1,'10:00','Cefalea intensa - posible hipertensión',
 'cancelada','baja','SP000017'),

-- === PASADAS - REPROGRAMADAS ===
('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f009',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e09',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE-8,'08:00','Control de hipertensión arterial - seguimiento mensual',
 'reprogramada','media','SP000009'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f015',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e15',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',
 '11111111-0000-0000-0000-000000000009',
 CURRENT_DATE-2,'08:30','Revisión post-operatoria de rodilla',
 'reprogramada','media','SP000015'),

-- === HOY - CONFIRMADAS ===
('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f018',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e01',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE,'08:00','EMERGENCIA: Palpitaciones y dolor torácico desde esta madrugada',
 'confirmada','emergencia','SP000018'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f019',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e03',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 '11111111-0000-0000-0000-000000000001',
 CURRENT_DATE,'10:00','Revisión de resultados de análisis de sangre completo',
 'confirmada','alta','SP000019'),

-- === HOY - PENDIENTES ===
('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f020',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e05',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 '11111111-0000-0000-0000-000000000002',
 CURRENT_DATE,'11:30','Control pediátrico - seguimiento vacunación niña 2 años',
 'pendiente','media','SP000020'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f021',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e07',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',
 '11111111-0000-0000-0000-000000000006',
 CURRENT_DATE,'16:00','Sesión psicológica - evaluación inicial por depresión',
 'pendiente','baja','SP000021'),

-- === PRÓXIMOS DÍAS ===
('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f022',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e08',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE+3,'09:00','Control de arritmia - Holter a revisar',
 'pendiente','media','SP000022'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f023',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e09',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',
 '11111111-0000-0000-0000-000000000009',
 CURRENT_DATE+3,'13:00','Dolor crónico en hombro derecho - evaluación artroscópica',
 'confirmada','alta','SP000023'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f024',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e10',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 '11111111-0000-0000-0000-000000000001',
 CURRENT_DATE+4,'10:30','Consulta por hipotiroidismo - revisión de TSH y ajuste de dosis',
 'pendiente','media','SP000024'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f025',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 '11111111-0000-0000-0000-000000000002',
 CURRENT_DATE+5,'09:00','Consulta pediátrica - tos y congestión nasal en nieto de 3 años',
 'pendiente','baja','SP000025'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f026',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e12',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',
 '11111111-0000-0000-0000-000000000006',
 CURRENT_DATE+6,'16:30','Terapia psicológica - manejo de fobia social',
 'pendiente','media','SP000026'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f027',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e13',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE+7,'08:30','Control post-evento cardíaco - electrocardiograma de control',
 'confirmada','alta','SP000027'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f028',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e14',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',
 '11111111-0000-0000-0000-000000000009',
 CURRENT_DATE+10,'08:00','Evaluación de fractura consolidada - retiro de inmovilización',
 'pendiente','media','SP000028'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f029',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e15',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 '11111111-0000-0000-0000-000000000001',
 CURRENT_DATE+10,'11:00','Control semestral EPOC - espirometría y evaluación funcional',
 'pendiente','baja','SP000029'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f030',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e01',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 '11111111-0000-0000-0000-000000000002',
 CURRENT_DATE+14,'09:30','Control pediátrico preventivo - chequeo anual hijo de 4 años',
 'pendiente','media','SP000030'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f031',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e04',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '11111111-0000-0000-0000-000000000003',
 CURRENT_DATE+14,'10:00','URGENTE: Control de hipertensión severa - PA 180/110 mmHg',
 'pendiente','emergencia','SP000031'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f032',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e06',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',
 '11111111-0000-0000-0000-000000000006',
 CURRENT_DATE+21,'15:00','Psicología - terapia de pareja - sesión mensual',
 'pendiente','media','SP000032'),

('f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f033',
 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e02',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',
 '11111111-0000-0000-0000-000000000009',
 CURRENT_DATE+30,'08:00','Evaluación de lumbalgia crónica - resonancia magnética a revisar',
 'pendiente','baja','SP000033');

-- ============================================================
-- HISTORIAL MÉDICO (para las 11 citas con estado "atendida")
-- ============================================================
INSERT INTO public.historial_medico
  (paciente_id, cita_id, medico_id,
   descripcion, diagnostico, tratamiento, recomendaciones,
   created_at, updated_at)
VALUES
-- Cita 1: Carlos Mendoza - Cardiología
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e01',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f001',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 'Paciente acude a control cardiológico trimestral. Refiere cumplimiento del '
 'tratamiento antihipertensivo. PA: 138/88 mmHg. FC: 72 lpm. Sin síntomas de alarma.',
 'Hipertensión arterial estadio I, controlada. Sin signos de daño orgánico.',
 'Continuar enalapril 10mg cada 12 horas. Mantener dieta baja en sodio. '
 'Actividad física moderada 30 min/día.',
 'Reducir consumo de sal. Evitar bebidas alcohólicas. '
 'Próximo control en 3 meses. Traer exámenes de función renal.',
 (NOW() - INTERVAL '24 days'), (NOW() - INTERVAL '24 days')),

-- Cita 2: María López - Medicina General
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e02',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f002',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 'Paciente gestante refiere cansancio excesivo desde hace 3 semanas. '
 'No fiebre. Exámenes de laboratorio: Hb 9.8 g/dL, ferritina baja.',
 'Anemia ferropénica en embarazo. Primer trimestre (10 semanas).',
 'Sulfato ferroso 300mg tres veces al día con jugo de naranja. '
 'Ácido fólico 5mg/día. Reposo relativo.',
 'Alimentación rica en hierro: legumbres, carnes rojas, espinacas. '
 'Evitar tomar hierro con café o leche. Control en 4 semanas con examen de control.',
 (NOW() - INTERVAL '22 days'), (NOW() - INTERVAL '22 days')),

-- Cita 3: Pedro Quispe - Pediatría
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e03',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f003',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 'Paciente pediátrico de 8 años con fiebre de 38.7°C por 3 días. '
 'Faringe eritematosa, amígdalas con exudado blanquecino. '
 'Test rápido de estreptococo positivo.',
 'Amigdalitis estreptocócica aguda.',
 'Amoxicilina 500mg cada 8 horas por 10 días. '
 'Ibuprofeno 200mg cada 8 horas si fiebre > 38.5°C. '
 'Paracetamol 500mg como alternativa.',
 'Hidratación abundante. Reposo escolar por 48 horas tras inicio de antibiótico. '
 'Evitar contacto con otros niños. Consultar si fiebre persiste más de 48h.',
 (NOW() - INTERVAL '20 days'), (NOW() - INTERVAL '20 days')),

-- Cita 5: Rosa Mamani - Psicología
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e05',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f005',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',
 'Primera consulta psicológica. Paciente de 50 años refiere ansiedad y '
 'estrés laboral intenso desde hace 6 meses. Insomnio de conciliación. '
 'GAD-7: 14 puntos (ansiedad moderada-severa).',
 'Trastorno de ansiedad generalizada (TAG) de intensidad moderada-severa.',
 'Inicio de terapia cognitivo-conductual (TCC) semanal. '
 'Técnicas de respiración diafragmática. Higiene del sueño. '
 'Se deriva a psiquiatría para evaluación de medicación si no mejora en 4 semanas.',
 'Practicar técnicas de relajación diariamente. Limitar uso de pantallas antes de dormir. '
 'Mantener rutina de sueño regular. Próxima sesión en 7 días.',
 (NOW() - INTERVAL '16 days'), (NOW() - INTERVAL '16 days')),

-- Cita 6: José Huanca - Medicina General
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e06',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f006',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 'Revisión de exámenes de laboratorio. Glucosa en ayunas: 126 mg/dL. '
 'Colesterol total: 210 mg/dL. LDL: 145 mg/dL. HDL: 38 mg/dL. '
 'Triglicéridos: 195 mg/dL. HbA1c: 6.8%.',
 'Diabetes mellitus tipo 2 con control glucémico subóptimo. Dislipidemia mixta.',
 'Metformina 850mg dos veces al día con alimentos. '
 'Atorvastatina 20mg en la noche. '
 'Derivación a nutricionista para plan dietético.',
 'Dieta hipoglucídica e hipograsa. Actividad física 150 min/semana. '
 'Automonitoreo de glucosa en ayunas. Control en 3 meses con HbA1c.',
 (NOW() - INTERVAL '14 days'), (NOW() - INTERVAL '14 days')),

-- Cita 8: Luis Gutiérrez - Pediatría (control de hija)
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e08',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f008',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 'Control pediátrico mensual de niña de 5 años, 3 meses. '
 'Talla: 108 cm (P50). Peso: 18.5 kg (P50). '
 'Desarrollo psicomotor acorde a edad. Vacunas al día.',
 'Niña sana. Desarrollo pondoestatural y psicomotor normal para la edad.',
 'No requiere tratamiento farmacológico. '
 'Suplemento de vitamina D 400 UI/día en temporada de invierno.',
 'Mantener dieta equilibrada con lácteos, frutas y verduras. '
 'Actividad física diaria al aire libre. Próximo control en 6 meses.',
 (NOW() - INTERVAL '10 days'), (NOW() - INTERVAL '10 days')),

-- Cita 10: Diego Morales - Psicología
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e10',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f010',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d04',
 'Sesión 3 de TCC. Paciente refiere mejoría en la calidad del sueño. '
 'Aplica técnicas de respiración con regularidad. '
 'PHQ-9: 7 (síntomas depresivos leves residuales). GAD-7: 8 (ansiedad leve).',
 'Trastorno de ansiedad generalizada en remisión parcial. '
 'Respuesta favorable a TCC.',
 'Continuar TCC semanal. Incorporar mindfulness diario 10 minutos. '
 'Registro de pensamientos automáticos.',
 'Mantener técnicas aprendidas. Continuar higiene del sueño. '
 'Evitar cafeína después del mediodía. Próxima sesión en 1 semana.',
 (NOW() - INTERVAL '7 days'), (NOW() - INTERVAL '7 days')),

-- Cita 11: Patricia Silva - Traumatología
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f011',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d05',
 'Paciente de 53 años consulta por dolor e inflamación en rodilla derecha '
 'de 2 meses de evolución. RMN: lesión de menisco interno grado II-III, '
 'derrame articular moderado.',
 'Meniscopatía degenerativa rodilla derecha con derrame articular.',
 'Naproxeno 500mg cada 12 horas por 10 días. '
 'Fisioterapia: 10 sesiones de ultrasonido y ejercicios de fortalecimiento. '
 'Se programa artroscopia diagnóstico-terapéutica en 3 semanas.',
 'Reposo relativo. Aplicar hielo 20 min 3 veces al día. '
 'Evitar subir escaleras y actividades de impacto. '
 'Traer exámenes preoperatorios en próxima cita.',
 (NOW() - INTERVAL '6 days'), (NOW() - INTERVAL '6 days')),

-- Cita 13: Elena Paredes - Cardiología (EMERGENCIA)
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e13',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f013',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 'URGENCIA: Paciente ingresa con dolor torácico opresivo 8/10, irradiado a '
 'brazo izquierdo y mandíbula, de 2 horas de evolución. Diaforesis. '
 'ECG: supradesnivel ST en V1-V4. Troponina I elevada (2.8 ng/mL). '
 'Derivada urgente a UCI cardiológica.',
 'Síndrome Coronario Agudo - IAMCEST anterior. '
 'Killip I al ingreso.',
 'Aspirina 300mg masticada. Clopidogrel 600mg carga. '
 'Heparina IV. Morfina 2mg IV para dolor. Oxígeno suplementario. '
 'Cateterismo cardíaco de emergencia realizado. Stent en DA proximal.',
 'Alta a las 72h con: Aspirina 100mg, Clopidogrel 75mg, Atorvastatina 80mg, '
 'Metoprolol 25mg, IECA. Control cardiológico urgente en 7 días. '
 'Rehabilitación cardíaca programada. Dieta cardioprotectora.',
 (NOW() - INTERVAL '4 days'), (NOW() - INTERVAL '4 days')),

-- Cita 14: Marco Delgado - Pediatría
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e14',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f014',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d03',
 'Control de crecimiento y desarrollo de niño de 8 años. '
 'Talla: 128 cm (P50). Peso: 27 kg (P50). IMC 16.5 (normal). '
 'Agudeza visual normal. Dentición mixta. Desarrollo cognitivo normal.',
 'Niño sano con crecimiento y desarrollo normal para la edad.',
 'No requiere tratamiento. Fluoruro tópico indicado por odontopediatra.',
 'Actividad física regular. Limitar pantallas a 2 horas/día. '
 'Control odontológico cada 6 meses. Próximo control en 1 año.',
 (NOW() - INTERVAL '3 days'), (NOW() - INTERVAL '3 days')),

-- Cita 16: Carlos Mendoza - Medicina General
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e01',
 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f016',
 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d02',
 'Chequeo general anual. PA: 130/85 mmHg. FC: 70 lpm. '
 'Peso: 78 kg. Talla: 175 cm. IMC: 25.5. Glucosa: 92 mg/dL. '
 'Colesterol total: 185 mg/dL. Hemoglobina: 15.2 g/dL.',
 'Hipertensión arterial controlada. Sobrepeso leve. Resto dentro de valores normales.',
 'Continuar medicación antihipertensiva actual. '
 'Plan nutricional para reducción de peso (meta: 73 kg).',
 'Dieta mediterránea. Ejercicio aeróbico 150 min/semana. '
 'Reducir consumo de ultraprocesados. Control en 6 meses.',
 (NOW() - INTERVAL '1 day'), (NOW() - INTERVAL '1 day'));

-- ============================================================
-- NOTIFICACIONES
-- ============================================================
INSERT INTO public.notificaciones
  (perfil_id, titulo, mensaje, tipo, leido, created_at)
VALUES
-- Admin (varias)
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
 'Nuevo paciente registrado',
 'Carmen Sánchez Fuentes (PAC-0015) se ha registrado en el sistema y ha agendado su primera cita.',
 'sistema', true, NOW() - INTERVAL '20 days'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
 'Emergencia cardíaca atendida',
 'La paciente Elena Paredes Vásquez fue atendida por emergencia coronaria. Dr. García realizó intervención. Revisar informe.',
 'emergencia', false, NOW() - INTERVAL '4 days'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
 'Reporte mensual disponible',
 '33 citas registradas este mes. 11 atendidas, 4 canceladas, 2 reprogramadas. Tasa de asistencia: 85%.',
 'sistema', false, NOW() - INTERVAL '1 day'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
 'Horario inactivo detectado',
 'El Dr. García López tiene el horario del viernes tarde marcado como inactivo. Verificar disponibilidad.',
 'alerta', false, NOW() - INTERVAL '2 days'),

-- Dr. García (médico@saludplus.pe)
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01',
 'Cita de emergencia confirmada',
 'Carlos Mendoza Rojas tiene cita de emergencia HOY a las 08:00. Diagnóstico: palpitaciones y dolor torácico.',
 'emergencia', false, NOW() - INTERVAL '1 hour'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01',
 'Control post-IAMCEST programado',
 'Elena Paredes Vásquez tiene control cardiológico el ' || TO_CHAR(CURRENT_DATE+7, 'DD/MM/YYYY') || ' a las 08:30. Post-stent DA proximal.',
 'cita', false, NOW() - INTERVAL '3 days'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01',
 'Cita cancelada',
 'María López Huamán canceló su cita del ' || TO_CHAR(CURRENT_DATE-1, 'DD/MM/YYYY') || '. Motivo: cefalea intensa.',
 'cita', true, NOW() - INTERVAL '1 day'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01',
 'Paciente crítico - Marco Delgado',
 'Marco Delgado Arenas (cardiopatía isquémica) tiene cita URGENTE el ' || TO_CHAR(CURRENT_DATE+14, 'DD/MM/YYYY') || '. PA reportada 180/110 mmHg.',
 'alerta', false, NOW() - INTERVAL '2 hours'),

-- Dra. Torres (medicina general)
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b02',
 'Nueva cita confirmada',
 'Pedro Quispe Flores tiene cita HOY a las 10:00 para revisión de análisis de sangre.',
 'cita', false, NOW() - INTERVAL '2 hours'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b02',
 'Recordatorio: Control diabético',
 'José Huanca Torres debe realizar examen de HbA1c para su próxima cita. Recordarle en consulta.',
 'alerta', true, NOW() - INTERVAL '7 days'),

-- Dr. Martínez (pediatría)
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b03',
 'Control pediátrico - cita hoy',
 'Rosa Mamani Ccopa tiene cita pediátrica HOY a las 11:30 para control de vacunación.',
 'cita', false, NOW() - INTERVAL '1 hour'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b03',
 'Nuevo paciente pediátrico',
 'Patricia Silva Mondragón agendó consulta pediátrica para nieto el ' || TO_CHAR(CURRENT_DATE+5, 'DD/MM/YYYY') || '.',
 'sistema', true, NOW() - INTERVAL '5 days'),

-- Dra. Flores (psicología)
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b04',
 'Primera sesión psicológica hoy',
 'Ana Ramos Sifuentes tiene evaluación inicial por depresión HOY a las 16:00. Preparar escala BDI.',
 'cita', false, NOW() - INTERVAL '30 minutes'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b04',
 'Terapia en progreso - Rosa Mamani',
 'Rosa Mamani (TAG) muestra mejoría en sesión 3. Continuar TCC. Revisar escala GAD-7 en próxima sesión.',
 'alerta', true, NOW() - INTERVAL '7 days'),

-- Dr. Chávez (traumatología)
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b05',
 'Cita confirmada - Dolor de hombro',
 'Sofía Castro Ríos tiene cita el ' || TO_CHAR(CURRENT_DATE+3, 'DD/MM/YYYY') || ' a las 13:00 por dolor crónico en hombro derecho.',
 'cita', false, NOW() - INTERVAL '1 day'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b05',
 'Paciente reprogramado',
 'Carmen Sánchez Fuentes reprogramó su revisión post-operatoria. Nueva fecha: ' || TO_CHAR(CURRENT_DATE+10, 'DD/MM/YYYY') || '.',
 'cita', true, NOW() - INTERVAL '2 days'),

-- Paciente 1: Carlos Mendoza (paciente@saludplus.pe)
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c01',
 'Cita de EMERGENCIA confirmada',
 'Su cita de emergencia con el Dr. Carlos García López (Cardiología) es HOY a las 08:00. Llegue puntual.',
 'emergencia', false, NOW() - INTERVAL '30 minutes'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c01',
 'Recordatorio de medicación',
 'Recuerde tomar su enalapril 10mg cada 12 horas. No suspenda el tratamiento sin consultar al médico.',
 'alerta', true, NOW() - INTERVAL '3 days'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c01',
 'Historial médico actualizado',
 'El Dr. Torres Vega registró su control anual del ' || TO_CHAR(CURRENT_DATE-1, 'DD/MM/YYYY') || '. Puede verlo en su historial.',
 'sistema', false, NOW() - INTERVAL '1 day'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c01',
 'Control pediátrico próximo',
 'Recuerde la cita pediátrica de su hijo el ' || TO_CHAR(CURRENT_DATE+14, 'DD/MM/YYYY') || ' a las 09:30.',
 'cita', false, NOW() - INTERVAL '2 hours'),

-- Paciente 3: Pedro Quispe
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c03',
 'Cita confirmada para hoy',
 'Su cita con la Dra. Ana Torres Vega (Medicina General) es HOY a las 10:00 en Consultorio 105.',
 'cita', false, NOW() - INTERVAL '1 hour'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c03',
 'Resultado de análisis listo',
 'Sus resultados de hemograma completo están disponibles. Preséntelos en su cita de hoy.',
 'sistema', true, NOW() - INTERVAL '2 days'),

-- Paciente 5: Rosa Mamani
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c05',
 'Cita pediátrica para hoy',
 'Control pediátrico de su hija con el Dr. Roberto Martínez es HOY a las 11:30 en Consultorio 102.',
 'cita', false, NOW() - INTERVAL '2 hours'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c05',
 'Resumen de sesión psicológica',
 'Su sesión con la Dra. Carmen Flores del ' || TO_CHAR(CURRENT_DATE-16, 'DD/MM/YYYY') || ' fue registrada. Continúe con las técnicas indicadas.',
 'sistema', true, NOW() - INTERVAL '16 days'),

-- Paciente 9: Sofía Castro
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c09',
 'Cita confirmada',
 'Su cita con el Dr. Miguel Chávez Romero (Traumatología) el ' || TO_CHAR(CURRENT_DATE+3, 'DD/MM/YYYY') || ' a las 13:00 está confirmada.',
 'cita', false, NOW() - INTERVAL '1 day'),

-- Paciente 13: Elena Paredes
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c13',
 'Alta médica - Control obligatorio',
 'Tuvo un evento cardíaco importante el ' || TO_CHAR(CURRENT_DATE-4, 'DD/MM/YYYY') || '. Su control post-IAMCEST está programado para el ' || TO_CHAR(CURRENT_DATE+7, 'DD/MM/YYYY') || '. Es OBLIGATORIO.',
 'emergencia', false, NOW() - INTERVAL '3 days'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c13',
 'Recordatorio de medicación crítica',
 'No olvide tomar: Aspirina 100mg, Clopidogrel 75mg, Atorvastatina 80mg y Metoprolol 25mg. No suspenda sin consultar.',
 'alerta', false, NOW() - INTERVAL '2 days'),

-- Paciente 4: Lucía Vargas (cita cancelada)
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c04',
 'Su cita fue cancelada',
 'Su cita del ' || TO_CHAR(CURRENT_DATE-18, 'DD/MM/YYYY') || ' con el Dr. García fue cancelada. Por favor reagende cuando pueda.',
 'cita', true, NOW() - INTERVAL '18 days'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c04',
 'URGENTE: Cita pendiente',
 'Tiene una cita pendiente el ' || TO_CHAR(CURRENT_DATE+14, 'DD/MM/YYYY') || ' por hipertensión severa. Es importante que asista.',
 'emergencia', false, NOW() - INTERVAL '12 hours');

-- ============================================================
-- AUDITORÍA (registros de ejemplo)
-- ============================================================
INSERT INTO public.auditoria
  (usuario_id, accion, tabla_afectada, registro_id, datos, created_at)
VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
 'INSERT','especialidades','11111111-0000-0000-0000-000000000001',
 '{"nombre":"Medicina General","estado":"activo"}'::jsonb,
 NOW() - INTERVAL '180 days'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
 'INSERT','medicos','d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d01',
 '{"perfil":"Carlos García López","especialidad":"Cardiología"}'::jsonb,
 NOW() - INTERVAL '120 days'),

('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01',
 'UPDATE','citas','f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f013',
 '{"estado_anterior":"confirmada","estado_nuevo":"atendida","motivo":"Emergencia IAMCEST"}'::jsonb,
 NOW() - INTERVAL '4 days'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
 'UPDATE','citas','f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f004',
 '{"estado_anterior":"confirmada","estado_nuevo":"cancelada","motivo":"Paciente no se presentó"}'::jsonb,
 NOW() - INTERVAL '18 days'),

('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b02',
 'INSERT','historial_medico',NULL,
 '{"paciente":"María López Huamán","diagnostico":"Anemia ferropénica en embarazo"}'::jsonb,
 NOW() - INTERVAL '22 days'),

('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c01',
 'INSERT','citas','f0eebc99-9c0b-4ef8-bb6d-6bb9bd38f018',
 '{"motivo":"Palpitaciones y dolor torácico","prioridad":"emergencia"}'::jsonb,
 NOW() - INTERVAL '2 hours');

-- ============================================================
-- FIN DEL SCRIPT
-- ============================================================
-- Para verificar la carga de datos:
--
-- SELECT 'especialidades' AS tabla, COUNT(*) FROM public.especialidades
-- UNION ALL
-- SELECT 'orientaciones', COUNT(*) FROM public.orientaciones_medicas
-- UNION ALL
-- SELECT 'perfiles', COUNT(*) FROM public.perfiles
-- UNION ALL
-- SELECT 'pacientes', COUNT(*) FROM public.pacientes
-- UNION ALL
-- SELECT 'medicos', COUNT(*) FROM public.medicos
-- UNION ALL
-- SELECT 'horarios', COUNT(*) FROM public.horarios_medicos
-- UNION ALL
-- SELECT 'citas', COUNT(*) FROM public.citas
-- UNION ALL
-- SELECT 'historial', COUNT(*) FROM public.historial_medico
-- UNION ALL
-- SELECT 'notificaciones', COUNT(*) FROM public.notificaciones
-- UNION ALL
-- SELECT 'auditoria', COUNT(*) FROM public.auditoria;
-- ============================================================

-- Database: dbSisEscolar

-- DROP DATABASE IF EXISTS "dbSisEscolar";

CREATE DATABASE "dbSisEscolar"
    WITH
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'Spanish_Guatemala.1252'
    LC_CTYPE = 'Spanish_Guatemala.1252'
    LOCALE_PROVIDER = 'libc'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1
    IS_TEMPLATE = False;

COMMENT ON DATABASE "dbSisEscolar"
    IS 'Administración Escolar';

-------------------------------*****AMILCAR CHEN*********----------------------
-- NIVEL 1: CATÁLOGOS INDEPENDIENTES
CREATE TABLE departamentos (
    id_depto SERIAL PRIMARY KEY,
    nombre_depto VARCHAR(100) NOT NULL
);

CREATE TABLE roles (
    id_rol SERIAL PRIMARY KEY,
    nombre_rol VARCHAR(50) -- 'Coordinador', 'Secretario', 'Enfermero', 'Administrador'
);

CREATE TABLE cursos (
    id_curso SERIAL PRIMARY KEY,
    nombre_curso VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE tipos_documentos (
    id_doc SERIAL PRIMARY KEY, 
    nombre_documento VARCHAR(100) -- 'Certificado Nacimiento', 'DPI Papa', 'Tarjeta Salud'
);

-- NIVEL 2: DEPENDENCIAS GEOGRÁFICAS Y SOCIALES
CREATE TABLE municipios (
    id_muni SERIAL PRIMARY KEY,
    id_depto INTEGER REFERENCES departamentos(id_depto),
    nombre_muni VARCHAR(100) NOT NULL
);

CREATE TABLE padres (
    id_padre SERIAL PRIMARY KEY,
    nombre_papa VARCHAR(100),
    apellido_papa VARCHAR(100),
    dpi_papa VARCHAR(20),
    nombre_mama VARCHAR(100),
    apellido_mama VARCHAR(100),
    dpi_mama VARCHAR(20),
    telefonos_contacto TEXT, -- Para n8n: '5544-3322, 1122-3344'
    religion VARCHAR(50)
);

-- NIVEL 3: ENTIDADES ORGANIZACIONALES
CREATE TABLE centros (
    id_centro SERIAL PRIMARY KEY,
    nombre_sucursal VARCHAR(100),
    id_muni INTEGER REFERENCES municipios(id_muni), -- Municipio donde queda el centro
    direccion_exacta TEXT
);

CREATE TABLE personal (
    id_personal SERIAL PRIMARY KEY,
    id_rol INTEGER REFERENCES roles(id_rol),
    id_centro INTEGER REFERENCES centros(id_centro),
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    dpi VARCHAR(20) UNIQUE,
    telefono VARCHAR(20),
    correo VARCHAR(100)
);

-- NIVEL 4: ENTIDAD CENTRAL (ALUMNOS)
CREATE TABLE alumnos (
    id_alumno SERIAL PRIMARY KEY,
    id_centro INTEGER REFERENCES centros(id_centro),
    id_padre INTEGER REFERENCES padres(id_padre),
    med VARCHAR(50), -- Registro Ministerio
    codigo_personal VARCHAR(50) UNIQUE,
    gui VARCHAR(50) UNIQUE,
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    grado VARCHAR(50),
    seccion CHAR(1),
    fecha_nacimiento DATE,
    fecha_inscripcion DATE DEFAULT CURRENT_DATE,
    taller_ocupacional VARCHAR(100),
    religion VARCHAR(50),
    -- Dirección del Alumno (Normalizada)
    id_muni_residencia INTEGER REFERENCES municipios(id_muni),
    categoria_residencia VARCHAR(50), -- Aldea, Caserío, Barrio
    nombre_residencia VARCHAR(100)
);

-- NIVEL 5: OPERACIONES Y AUTOMATIZACIÓN (REPORTES Y NOTAS)
CREATE TABLE notas (
    id_nota SERIAL PRIMARY KEY,
    id_alumno INTEGER REFERENCES alumnos(id_alumno) ON DELETE CASCADE,
    id_curso INTEGER REFERENCES cursos(id_curso),
    punteo DECIMAL(5,2) CHECK (punteo >= 0 AND punteo <= 100)
);

CREATE TABLE expedientes (
    id_expediente SERIAL PRIMARY KEY,
    id_alumno INTEGER REFERENCES alumnos(id_alumno),
    id_doc INTEGER REFERENCES tipos_documentos(id_doc),
    entregado BOOLEAN DEFAULT FALSE,
    fecha_recepcion DATE,
    dias_limite_entrega INTEGER DEFAULT 30 -- Requisito de tiempo que mencionaste
);

CREATE TABLE reportes_clinicos (
    id_reporte SERIAL PRIMARY KEY,
    id_alumno INTEGER REFERENCES alumnos(id_alumno),
    id_enfermero INTEGER REFERENCES personal(id_personal),
    fecha_cita TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    motivo_consulta TEXT,
    diagnostico TEXT,
    inicio_reposo DATE,
    fin_reposo DATE,
    motivo_reposo TEXT,
    pdf_generado_url TEXT,
    notificado_staff BOOLEAN DEFAULT FALSE
);

CREATE TABLE traslados_retiros (
    id_movimiento SERIAL PRIMARY KEY,
    id_alumno INTEGER REFERENCES alumnos(id_alumno),
    tipo_movimiento VARCHAR(20), -- 'TRASLADO' o 'RETIRO'
    fecha DATE DEFAULT CURRENT_DATE,
    motivo TEXT,
    centro_educativo_destino VARCHAR(150),
    llevo_expediente BOOLEAN,
    motivo_no_expediente TEXT
);

-- NIVEL 6: BITÁCORA DE ERRORES (REQUISITO C DEL PROYECTO)
CREATE TABLE logs_n8n (
    id_log SERIAL PRIMARY KEY,
    workflow_id VARCHAR(100),
    error_mensaje TEXT,
    datos_recibidos JSONB, -- Guarda el error exacto para auditoría
    fecha_error TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- VISTA DE DIRECCIÓN Y EDAD (REQUISITO DE AUTOMATIZACIÓN)
CREATE VIEW vista_detalles_alumno AS
SELECT 
    a.*,
    EXTRACT(YEAR FROM AGE(CURRENT_DATE, a.fecha_nacimiento)) as edad,
    CONCAT(a.categoria_residencia, ' ', a.nombre_residencia, ', ', m.nombre_muni, ', ', d.nombre_depto) as direccion_general
FROM alumnos a
JOIN municipios m ON a.id_muni_residencia = m.id_muni
JOIN departamentos d ON m.id_depto = d.id_depto;
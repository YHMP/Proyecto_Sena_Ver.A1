-- ═══════════════════════════════════════════════════════════════
-- SCRIPT DE CREACIÓN DE TABLAS - ContrataPlus
-- Para ejecutar en pgAdmin4 (PostgreSQL local independiente)
-- ═══════════════════════════════════════════════════════════════

-- 1. CREAR ENUM PARA ROLES
CREATE TYPE app_role AS ENUM ('admin', 'user');

-- 2. TABLA: profiles (usuarios)
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    age INTEGER,
    country TEXT,
    address TEXT,
    bio TEXT,
    document_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. TABLA: user_roles (roles de usuario)
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, role)
);

-- 4. TABLA: documents (documentos de usuarios)
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. TABLA: postulaciones (ofertas de empleo)
CREATE TABLE postulaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    empresa TEXT NOT NULL,
    ubicacion TEXT NOT NULL,
    tipo_empleo TEXT NOT NULL,
    salario TEXT,
    requisitos TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. TABLA: aplicaciones (solicitudes a postulaciones)
CREATE TABLE aplicaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    postulacion_id UUID NOT NULL REFERENCES postulaciones(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    documento_ids UUID[] NOT NULL,
    mensaje TEXT,
    estado TEXT NOT NULL DEFAULT 'pendiente',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. ÍNDICES PARA RENDIMIENTO
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_postulaciones_created_by ON postulaciones(created_by);
CREATE INDEX idx_aplicaciones_postulacion_id ON aplicaciones(postulacion_id);
CREATE INDEX idx_aplicaciones_user_id ON aplicaciones(user_id);
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);

-- 8. FUNCIÓN: actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 9. TRIGGERS PARA updated_at
CREATE TRIGGER update_postulaciones_updated_at
    BEFORE UPDATE ON postulaciones
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_aplicaciones_updated_at
    BEFORE UPDATE ON aplicaciones
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 10. FUNCIÓN: verificar rol de usuario
CREATE OR REPLACE FUNCTION has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = _user_id AND role = _role
    );
$$ LANGUAGE sql STABLE;

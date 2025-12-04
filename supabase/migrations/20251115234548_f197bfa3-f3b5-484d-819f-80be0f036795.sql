-- Añadir campos adicionales a la tabla profiles para información de usuario
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS country TEXT,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS age INTEGER,
ADD COLUMN IF NOT EXISTS document_url TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT;

-- Crear bucket para documentos de perfil si no existe
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-documents', 'profile-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Políticas de storage para documentos de perfil
CREATE POLICY "Los usuarios pueden ver sus propios documentos de perfil"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'profile-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Los usuarios pueden subir sus propios documentos de perfil"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'profile-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Los usuarios pueden actualizar sus propios documentos de perfil"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'profile-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Los usuarios pueden eliminar sus propios documentos de perfil"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'profile-documents' AND auth.uid()::text = (storage.foldername(name))[1]);
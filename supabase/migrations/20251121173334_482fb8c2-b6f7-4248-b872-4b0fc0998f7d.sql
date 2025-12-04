-- Hacer público el bucket de documentos de perfil
UPDATE storage.buckets 
SET public = true 
WHERE id = 'profile-documents';

-- Política: Los usuarios pueden ver sus propios documentos
CREATE POLICY "Usuarios pueden ver sus propios documentos"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'profile-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Política: Los usuarios pueden subir sus propios documentos
CREATE POLICY "Usuarios pueden subir sus propios documentos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'profile-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Política: Los usuarios pueden actualizar sus propios documentos
CREATE POLICY "Usuarios pueden actualizar sus propios documentos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'profile-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Política: Los usuarios pueden eliminar sus propios documentos
CREATE POLICY "Usuarios pueden eliminar sus propios documentos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'profile-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);
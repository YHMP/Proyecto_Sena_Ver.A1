-- Política para permitir a los admins ver perfiles de usuarios que aplicaron a sus postulaciones
CREATE POLICY "Admins pueden ver perfiles de aplicantes"
ON public.profiles
FOR SELECT
USING (
  has_role(auth.uid(), 'admin'::app_role) 
  AND EXISTS (
    SELECT 1 
    FROM public.aplicaciones a
    JOIN public.postulaciones p ON a.postulacion_id = p.id
    WHERE a.user_id = profiles.id
    AND p.created_by = auth.uid()
  )
);
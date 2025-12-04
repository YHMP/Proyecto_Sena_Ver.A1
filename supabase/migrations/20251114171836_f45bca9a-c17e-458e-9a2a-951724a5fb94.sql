-- Crear función para actualizar timestamps (si no existe)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Crear tabla de postulaciones de empleo
CREATE TABLE public.postulaciones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  empresa TEXT NOT NULL,
  ubicacion TEXT NOT NULL,
  salario TEXT,
  tipo_empleo TEXT NOT NULL,
  requisitos TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar Row Level Security
ALTER TABLE public.postulaciones ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para postulaciones
CREATE POLICY "Todos pueden ver las postulaciones"
ON public.postulaciones
FOR SELECT
USING (true);

CREATE POLICY "Solo admins pueden crear postulaciones"
ON public.postulaciones
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins pueden actualizar sus postulaciones"
ON public.postulaciones
FOR UPDATE
USING (has_role(auth.uid(), 'admin') AND auth.uid() = created_by);

CREATE POLICY "Admins pueden eliminar sus postulaciones"
ON public.postulaciones
FOR DELETE
USING (has_role(auth.uid(), 'admin') AND auth.uid() = created_by);

-- Trigger para actualizar el timestamp
CREATE TRIGGER update_postulaciones_updated_at
BEFORE UPDATE ON public.postulaciones
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Tabla para las aplicaciones a postulaciones
CREATE TABLE public.aplicaciones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  postulacion_id UUID NOT NULL REFERENCES public.postulaciones(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  documento_ids UUID[] NOT NULL,
  mensaje TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(postulacion_id, user_id)
);

-- Habilitar RLS para aplicaciones
ALTER TABLE public.aplicaciones ENABLE ROW LEVEL SECURITY;

-- Políticas para aplicaciones
CREATE POLICY "Usuarios pueden ver sus aplicaciones"
ON public.aplicaciones
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins pueden ver aplicaciones a sus postulaciones"
ON public.aplicaciones
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.postulaciones
    WHERE postulaciones.id = aplicaciones.postulacion_id
    AND postulaciones.created_by = auth.uid()
    AND has_role(auth.uid(), 'admin')
  )
);

CREATE POLICY "Usuarios pueden crear aplicaciones"
ON public.aplicaciones
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden actualizar sus aplicaciones"
ON public.aplicaciones
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Admins pueden actualizar estado de aplicaciones"
ON public.aplicaciones
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.postulaciones
    WHERE postulaciones.id = aplicaciones.postulacion_id
    AND postulaciones.created_by = auth.uid()
    AND has_role(auth.uid(), 'admin')
  )
);

-- Trigger para actualizar timestamp de aplicaciones
CREATE TRIGGER update_aplicaciones_updated_at
BEFORE UPDATE ON public.aplicaciones
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
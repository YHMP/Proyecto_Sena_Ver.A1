-- ====================================
-- PASO 1: Crear tabla de perfiles de usuario
-- ====================================
-- Esta tabla almacena información adicional del usuario
-- Se vincula con auth.users mediante el campo id
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  email text unique not null,
  created_at timestamp with time zone default now() not null
);

-- Habilitar Row Level Security (RLS) para proteger los datos
alter table public.profiles enable row level security;

-- Política: Los usuarios pueden ver su propio perfil
create policy "Los usuarios pueden ver su propio perfil"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Política: Los usuarios pueden actualizar su propio perfil
create policy "Los usuarios pueden actualizar su propio perfil"
  on public.profiles
  for update
  using (auth.uid() = id);

-- Política: Permitir inserción de perfil al registrarse
create policy "Los usuarios pueden crear su propio perfil"
  on public.profiles
  for insert
  with check (auth.uid() = id);

-- ====================================
-- PASO 2: Crear función para auto-crear perfil
-- ====================================
-- Esta función se ejecuta automáticamente cuando un usuario se registra
-- Extrae el username del metadata y crea el perfil
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, email)
  values (
    new.id,
    new.raw_user_meta_data->>'username',
    new.email
  );
  return new;
end;
$$;

-- Trigger que ejecuta la función al crear un usuario
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ====================================
-- PASO 3: Crear enum y tabla de roles
-- ====================================
-- Enum para definir los tipos de roles disponibles
create type public.app_role as enum ('admin', 'user');

-- Tabla para asignar roles a usuarios
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null default 'user',
  created_at timestamp with time zone default now() not null,
  unique(user_id, role)
);

-- Habilitar RLS
alter table public.user_roles enable row level security;

-- Política: Los usuarios pueden ver sus propios roles
create policy "Los usuarios pueden ver sus propios roles"
  on public.user_roles
  for select
  using (auth.uid() = user_id);

-- ====================================
-- PASO 4: Función para verificar roles
-- ====================================
-- Esta función verifica si un usuario tiene un rol específico
-- Se usa en políticas RLS de otras tablas
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

-- ====================================
-- PASO 5: Crear bucket de almacenamiento para documentos
-- ====================================
-- Bucket privado para almacenar CVs y cartas de presentación
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false);

-- ====================================
-- PASO 6: Políticas de storage para documentos
-- ====================================
-- Permitir que usuarios vean sus propios documentos
create policy "Los usuarios pueden ver sus propios documentos"
  on storage.objects
  for select
  using (
    bucket_id = 'documents' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Permitir que usuarios suban sus propios documentos
create policy "Los usuarios pueden subir sus propios documentos"
  on storage.objects
  for insert
  with check (
    bucket_id = 'documents' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Permitir que usuarios eliminen sus propios documentos
create policy "Los usuarios pueden eliminar sus propios documentos"
  on storage.objects
  for delete
  using (
    bucket_id = 'documents' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ====================================
-- PASO 7: Crear tabla de documentos
-- ====================================
-- Esta tabla registra los documentos subidos por cada usuario
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  file_name text not null,
  file_url text not null,
  file_type text not null check (file_type in ('resume', 'cover_letter', 'certificate', 'other')),
  file_size bigint,
  uploaded_at timestamp with time zone default now() not null
);

-- Habilitar RLS
alter table public.documents enable row level security;

-- Política: Los usuarios pueden ver sus propios documentos
create policy "Los usuarios pueden ver sus propios documentos"
  on public.documents
  for select
  using (auth.uid() = user_id);

-- Política: Los usuarios pueden insertar sus propios documentos
create policy "Los usuarios pueden insertar sus propios documentos"
  on public.documents
  for insert
  with check (auth.uid() = user_id);

-- Política: Los usuarios pueden eliminar sus propios documentos
create policy "Los usuarios pueden eliminar sus propios documentos"
  on public.documents
  for delete
  using (auth.uid() = user_id);

-- Política: Los admins pueden ver todos los documentos
create policy "Los administradores pueden ver todos los documentos"
  on public.documents
  for select
  using (public.has_role(auth.uid(), 'admin'));

-- ====================================
-- PASO 8: Índices para mejorar rendimiento
-- ====================================
create index idx_profiles_username on public.profiles(username);
create index idx_profiles_email on public.profiles(email);
create index idx_documents_user_id on public.documents(user_id);
create index idx_documents_file_type on public.documents(file_type);
create index idx_user_roles_user_id on public.user_roles(user_id);
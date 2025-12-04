/**
 * HOOK: useAuth
 * 
 * DESCRIPCIÓN:
 * Hook personalizado para manejar toda la lógica de autenticación en la aplicación.
 * Proporciona funciones para registro, inicio de sesión, cierre de sesión y gestión del estado del usuario.
 * 
 * FUNCIONALIDADES:
 * - signUp: Registra un nuevo usuario con username, email y password
 * - signIn: Inicia sesión con email/username y password
 * - signOut: Cierra sesión del usuario actual
 * - getProfile: Obtiene el perfil del usuario desde la tabla profiles
 * 
 * ESTADO RETORNADO:
 * - user: Objeto User de Supabase con info del usuario autenticado (null si no hay sesión)
 * - session: Objeto Session de Supabase con tokens JWT y refresh token
 * - loading: Boolean que indica si se está verificando la autenticación inicial
 * 
 * RELACIONES:
 * - Usa: @supabase/supabase-js (tipos User y Session)
 * - Usa: @/integrations/supabase/client (cliente de Supabase)
 * - Usado en: Todos los componentes que requieren autenticación (PaginaPrincipal, ProfileDropdown, etc.)
 * 
 * TABLAS DE BASE DE DATOS:
 * - auth.users: Tabla gestionada por Supabase Auth
 * - profiles: Tabla pública con información adicional del usuario
 * - user_roles: Tabla para gestionar roles (admin/user)
 */

import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export function useAuth() {
  // Estado para almacenar el objeto User de Supabase (contiene id, email, metadata)
  const [user, setUser] = useState<User | null>(null);
  
  // Estado para almacenar la sesión activa (contiene access_token, refresh_token, expires_at)
  const [session, setSession] = useState<Session | null>(null);
  
  // Estado para indicar si se está verificando la autenticación inicial
  const [loading, setLoading] = useState(true);

  /**
   * EFFECT: Inicialización de autenticación
   * 
   * FUNCIONALIDAD:
   * 1. Suscribe un listener para detectar cambios en el estado de autenticación
   * 2. Verifica si existe una sesión activa al cargar la página
   * 3. Actualiza los estados user, session y loading según corresponda
   * 
   * EVENTOS CAPTURADOS:
   * - SIGNED_IN: Usuario inició sesión exitosamente
   * - SIGNED_OUT: Usuario cerró sesión
   * - TOKEN_REFRESHED: El token de acceso fue renovado automáticamente
   * - USER_UPDATED: Información del usuario fue actualizada
   */
  useEffect(() => {
    // Objeto subscription que contiene la suscripción al listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      // Callback que se ejecuta en cada cambio de autenticación
      (event, session) => {
        console.log('🔐 Auth event:', event); // Log para debugging
        setSession(session);                  // Actualizar sesión
        setUser(session?.user ?? null);       // Actualizar usuario (null si session es null)
        setLoading(false);                    // Finalizar estado de carga
      }
    );

    // Verificar si ya existe una sesión guardada en localStorage al cargar
    // Esto permite mantener la sesión entre recargas de página
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Cleanup function: desuscribirse del listener al desmontar el componente
    // Previene memory leaks y comportamientos inesperados
    return () => subscription.unsubscribe();
  }, []); // Array vacío = solo ejecutar al montar/desmontar

  /**
   * FUNCIÓN: signUp
   * Registra un nuevo usuario en el sistema
   * 
   * PROCESO DETALLADO:
   * 1. Llama a supabase.auth.signUp() para crear usuario en auth.users
   * 2. Guarda username en raw_user_meta_data para acceso posterior
   * 3. El trigger 'on_auth_user_created' se dispara automáticamente y:
   *    - Crea un registro en la tabla 'profiles' con id, username, email
   * 4. Inserta un registro en 'user_roles' asignando rol 'user' por defecto
   * 5. Retorna objeto con error null si todo es exitoso
   * 
   * PARÁMETROS:
   * @param username - String: Nombre de usuario único (validado en frontend)
   * @param email - String: Email válido del usuario
   * @param password - String: Contraseña (mínimo 6 caracteres requerido por Supabase)
   * 
   * RETORNO:
   * @returns Promise<{ error: null | AuthError }> - Objeto con propiedad error
   * 
   * MANEJO DE ERRORES:
   * - Email duplicado: Supabase retorna error automáticamente
   * - Username duplicado: Trigger falla y retorna error
   * - Contraseña débil: Validado por Supabase Auth
   * 
   * RELACIONES CON BD:
   * - Escribe en: auth.users (tabla de Supabase Auth)
   * - Trigger crea en: profiles (via on_auth_user_created)
   * - Inserta en: user_roles
   */
  const signUp = async (username: string, email: string, password: string) => {
    try {
      // Objeto con resultado del registro { data, error }
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,    // Email para autenticación
        password, // Contraseña hasheada por Supabase
        options: {
          data: {
            username, // Metadata del usuario guardada en raw_user_meta_data
          },
          // URL de redirección después de confirmar email
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      // Si hubo error en el registro, lanzar excepción
      if (signUpError) throw signUpError;

      // Si el usuario fue creado exitosamente (data.user existe)
      if (data.user) {
        // Insertar registro en tabla user_roles con rol por defecto
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({
            user_id: data.user.id, // UUID del usuario recién creado
            role: 'user',          // Rol por defecto (enum: 'admin' | 'user')
          });

        // Log de error si falla la asignación de rol (no crítico)
        if (roleError) {
          console.error('Error asignando rol:', roleError);
        }
      }

      // Retornar objeto exitoso con error null
      return { error: null };
    } catch (error: any) {
      console.error('Error en signUp:', error);
      // Retornar objeto con el error capturado
      return { error };
    }
  };

  /**
   * Función para iniciar sesión
   * 
   * PROCESO:
   * 1. Intenta login con el identificador (puede ser email o username)
   * 2. Si falla con email, busca el email asociado al username
   * 3. Reintenta login con el email encontrado
   * 4. Supabase maneja automáticamente la sesión y tokens
   * 
   * @param identifier - Email o username del usuario
   * @param password - Contraseña del usuario
   * @returns { error } - Error si algo falla, null si es exitoso
   */
  const signIn = async (identifier: string, password: string) => {
    try {
      // Paso 1: Intentar login directamente (asumiendo que es email)
      let { error: signInError } = await supabase.auth.signInWithPassword({
        email: identifier,
        password,
      });

      // Paso 2: Si falla, intentar buscar por username
      if (signInError) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('email')
          .eq('username', identifier)
          .maybeSingle();

        if (profileError || !profile) {
          throw new Error('Usuario o contraseña incorrectos');
        }

        // Paso 3: Reintentar login con el email encontrado
        const { error: retryError } = await supabase.auth.signInWithPassword({
          email: profile.email,
          password,
        });

        if (retryError) throw retryError;
      }

      return { error: null };
    } catch (error: any) {
      console.error('Error en signIn:', error);
      return { error };
    }
  };

  /**
   * Función para cerrar sesión
   * 
   * PROCESO:
   * 1. Llama a supabase.auth.signOut()
   * 2. Limpia el localStorage automáticamente
   * 3. El listener onAuthStateChange actualiza el estado
   */
  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error: any) {
      console.error('Error en signOut:', error);
      return { error };
    }
  };

  /**
   * Función para obtener el perfil del usuario
   * 
   * @param userId - ID del usuario
   * @returns { data, error } - Perfil del usuario o error
   */
  const getProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      console.error('Error obteniendo perfil:', error);
      return { data: null, error };
    }
  };

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    getProfile,
  };
}

/**
 * PRUEBAS UNITARIAS: useAuth
 * 
 * Este archivo contiene pruebas para el hook personalizado useAuth,
 * que maneja toda la lógica de autenticación en la aplicación.
 * 
 * HOOK BAJO PRUEBA: src/hooks/useAuth.ts
 * 
 * ESTRUCTURA DE PRUEBAS:
 * 1. Estado inicial del hook
 * 2. Proceso de signUp (registro de usuarios)
 * 3. Proceso de signIn (inicio de sesión)
 * 4. Proceso de signOut (cierre de sesión)
 * 5. Obtención de perfil de usuario
 * 
 * MOCKS:
 * - supabase.auth: mock del módulo de autenticación
 * - supabase.from: mock para operaciones de base de datos
 * 
 * RELACIONES CON BASE DE DATOS:
 * - auth.users: Tabla de usuarios de Supabase Auth
 * - profiles: Tabla de perfiles públicos
 * - user_roles: Tabla de roles de usuario
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useAuth } from '../src/hooks/useAuth';
import { supabase } from '../src/integrations/supabase/client';

// Mock completo del cliente Supabase
jest.mock('../src/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
      getSession: jest.fn(() => Promise.resolve({ data: { session: null } })),
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null })),
          maybeSingle: jest.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
      insert: jest.fn(() => Promise.resolve({ data: null, error: null })),
    })),
  },
}));

/**
 * PRUEBA 1: Estado inicial del hook
 * 
 * DESCRIPCIÓN:
 * Verifica que el hook se inicializa correctamente con valores por defecto:
 * - user: null (sin usuario autenticado)
 * - session: null (sin sesión activa)
 * - loading: true (verificando autenticación)
 * 
 * PROBLEMA IDENTIFICADO:
 * En versiones primitivas, el estado loading permanecía en true indefinidamente
 * si no había sesión, causando que la UI mostrara un spinner infinito.
 * 
 * CÓDIGO PROBLEMÁTICO ORIGINAL:
 * useEffect(() => {
 *   supabase.auth.getSession().then(({ data }) => {
 *     if (data.session) {  // ❌ Solo actualizaba loading si había sesión
 *       setLoading(false);
 *     }
 *   });
 * }, []);
 * 
 * SOLUCIÓN IMPLEMENTADA:
 * useEffect(() => {
 *   supabase.auth.getSession().then(({ data }) => {
 *     setSession(data.session);
 *     setUser(data.session?.user ?? null);
 *     setLoading(false);  // ✅ Siempre actualiza loading
 *   });
 * }, []);
 */
describe('useAuth - Estado Inicial', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('debe inicializarse con valores por defecto correctos', async () => {
    const { result } = renderHook(() => useAuth());

    // Verificar estado inicial
    expect(result.current.user).toBeNull();
    expect(result.current.session).toBeNull();
    expect(result.current.loading).toBe(true);

    // Esperar a que loading cambie a false
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  test('debe proporcionar todas las funciones de autenticación', () => {
    const { result } = renderHook(() => useAuth());

    // Verificar que todas las funciones están disponibles
    expect(typeof result.current.signUp).toBe('function');
    expect(typeof result.current.signIn).toBe('function');
    expect(typeof result.current.signOut).toBe('function');
    expect(typeof result.current.getProfile).toBe('function');
  });

  test('debe suscribirse a cambios de autenticación al montarse', () => {
    renderHook(() => useAuth());

    // Verificar que se llamó a onAuthStateChange
    expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
  });

  test('debe desuscribirse de cambios de autenticación al desmontarse', () => {
    const mockUnsubscribe = jest.fn();
    (supabase.auth.onAuthStateChange as jest.Mock).mockReturnValue({
      data: { subscription: { unsubscribe: mockUnsubscribe } },
    });

    const { unmount } = renderHook(() => useAuth());
    unmount();

    // Verificar que se llamó a unsubscribe
    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});

/**
 * PRUEBA 2: Proceso de signUp (Registro)
 * 
 * DESCRIPCIÓN:
 * Verifica el proceso completo de registro de un nuevo usuario:
 * 1. Llamada a supabase.auth.signUp con email y password
 * 2. Almacenamiento de username en raw_user_meta_data
 * 3. Inserción de rol 'user' en tabla user_roles
 * 
 * PROBLEMA IDENTIFICADO:
 * En versiones primitivas, el rol del usuario no se asignaba correctamente
 * debido a que la inserción en user_roles se hacía antes de que el usuario
 * existiera en auth.users, causando errores de foreign key.
 * 
 * CÓDIGO PROBLEMÁTICO ORIGINAL:
 * const signUp = async (username, email, password) => {
 *   await supabase.from('user_roles').insert({ role: 'user' }); // ❌ Sin user_id
 *   await supabase.auth.signUp({ email, password });
 * };
 * 
 * SOLUCIÓN IMPLEMENTADA:
 * const signUp = async (username, email, password) => {
 *   const { data } = await supabase.auth.signUp({ email, password });
 *   if (data.user) {
 *     await supabase.from('user_roles').insert({
 *       user_id: data.user.id,  // ✅ Usa el ID del usuario recién creado
 *       role: 'user',
 *     });
 *   }
 * };
 */
describe('useAuth - SignUp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('debe registrar un usuario exitosamente', async () => {
    // Configurar mock para registro exitoso
    const mockUser = { id: 'user-123', email: 'test@ejemplo.com' };
    (supabase.auth.signUp as jest.Mock).mockResolvedValue({
      data: { user: mockUser },
      error: null,
    });

    const { result } = renderHook(() => useAuth());

    let response: any;
    await act(async () => {
      response = await result.current.signUp('testuser', 'test@ejemplo.com', 'password123');
    });

    // Verificar que no hay error
    expect(response.error).toBeNull();

    // Verificar que se llamó a signUp con los parámetros correctos
    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'test@ejemplo.com',
      password: 'password123',
      options: expect.objectContaining({
        data: { username: 'testuser' },
      }),
    });
  });

  test('debe asignar rol "user" después del registro', async () => {
    const mockUser = { id: 'user-456' };
    const mockInsert = jest.fn().mockResolvedValue({ error: null });
    
    (supabase.auth.signUp as jest.Mock).mockResolvedValue({
      data: { user: mockUser },
      error: null,
    });

    (supabase.from as jest.Mock).mockReturnValue({
      insert: mockInsert,
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(),
          maybeSingle: jest.fn(),
        })),
      })),
    });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.signUp('nuevouser', 'nuevo@ejemplo.com', 'password');
    });

    // Verificar que se insertó el rol
    expect(supabase.from).toHaveBeenCalledWith('user_roles');
    expect(mockInsert).toHaveBeenCalledWith({
      user_id: 'user-456',
      role: 'user',
    });
  });

  test('debe manejar errores de registro correctamente', async () => {
    const mockError = { message: 'Email ya registrado' };
    (supabase.auth.signUp as jest.Mock).mockResolvedValue({
      data: { user: null },
      error: mockError,
    });

    const { result } = renderHook(() => useAuth());

    let response: any;
    await act(async () => {
      response = await result.current.signUp('user', 'existente@mail.com', 'pass');
    });

    // Verificar que se retorna el error
    expect(response.error).toBeDefined();
    expect(response.error.message).toBe('Email ya registrado');
  });
});

/**
 * PRUEBA 3: Proceso de signIn (Inicio de Sesión)
 * 
 * DESCRIPCIÓN:
 * Verifica el proceso de inicio de sesión con email o username:
 * 1. Intento directo con email
 * 2. Si falla, búsqueda de email por username en tabla profiles
 * 3. Reintento con email encontrado
 * 
 * PROBLEMA IDENTIFICADO:
 * En versiones primitivas, el login solo funcionaba con email, no con username.
 * Esto causaba confusión porque el formulario de login pedía "Usuario o Email"
 * pero solo el email funcionaba.
 * 
 * CÓDIGO PROBLEMÁTICO ORIGINAL:
 * const signIn = async (email, password) => {
 *   return await supabase.auth.signInWithPassword({ email, password });
 *   // ❌ No manejaba el caso de login con username
 * };
 * 
 * SOLUCIÓN IMPLEMENTADA:
 * const signIn = async (identifier, password) => {
 *   let { error } = await supabase.auth.signInWithPassword({ email: identifier, password });
 *   if (error) {
 *     // Buscar email por username
 *     const { data: profile } = await supabase.from('profiles')
 *       .select('email').eq('username', identifier).maybeSingle();
 *     if (profile) {
 *       // Reintentar con email encontrado
 *       return await supabase.auth.signInWithPassword({ email: profile.email, password });
 *     }
 *   }
 * };
 */
describe('useAuth - SignIn', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('debe iniciar sesión con email correctamente', async () => {
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: { user: { id: 'user-abc' } },
      error: null,
    });

    const { result } = renderHook(() => useAuth());

    let response: any;
    await act(async () => {
      response = await result.current.signIn('user@ejemplo.com', 'password123');
    });

    // Verificar que no hay error
    expect(response.error).toBeNull();

    // Verificar que se llamó con los parámetros correctos
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'user@ejemplo.com',
      password: 'password123',
    });
  });

  test('debe buscar email por username si el login directo falla', async () => {
    // Primer intento falla (no es email válido)
    (supabase.auth.signInWithPassword as jest.Mock)
      .mockResolvedValueOnce({ error: { message: 'Invalid email' } })
      .mockResolvedValueOnce({ error: null });

    // Mock de búsqueda de perfil
    const mockMaybeSingle = jest.fn().mockResolvedValue({
      data: { email: 'real@ejemplo.com' },
      error: null,
    });

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          maybeSingle: mockMaybeSingle,
        })),
      })),
    });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.signIn('miUsername', 'password');
    });

    // Verificar que se buscó el perfil
    expect(supabase.from).toHaveBeenCalledWith('profiles');

    // Verificar segundo intento con email correcto
    expect(supabase.auth.signInWithPassword).toHaveBeenLastCalledWith({
      email: 'real@ejemplo.com',
      password: 'password',
    });
  });

  test('debe retornar error si credenciales son incorrectas', async () => {
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
      error: { message: 'Invalid credentials' },
    });

    const mockMaybeSingle = jest.fn().mockResolvedValue({
      data: null,
      error: null,
    });

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          maybeSingle: mockMaybeSingle,
        })),
      })),
    });

    const { result } = renderHook(() => useAuth());

    let response: any;
    await act(async () => {
      response = await result.current.signIn('noexiste', 'wrongpass');
    });

    // Verificar que se retorna error
    expect(response.error).toBeDefined();
  });
});

/**
 * PRUEBA 4: Proceso de signOut (Cierre de Sesión)
 * 
 * DESCRIPCIÓN:
 * Verifica que el cierre de sesión:
 * 1. Llama a supabase.auth.signOut()
 * 2. Limpia la sesión y tokens
 * 3. Retorna error null si es exitoso
 */
describe('useAuth - SignOut', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('debe cerrar sesión exitosamente', async () => {
    (supabase.auth.signOut as jest.Mock).mockResolvedValue({ error: null });

    const { result } = renderHook(() => useAuth());

    let response: any;
    await act(async () => {
      response = await result.current.signOut();
    });

    // Verificar que no hay error
    expect(response.error).toBeNull();

    // Verificar que se llamó a signOut
    expect(supabase.auth.signOut).toHaveBeenCalled();
  });

  test('debe manejar errores de cierre de sesión', async () => {
    const mockError = { message: 'Network error' };
    (supabase.auth.signOut as jest.Mock).mockResolvedValue({ error: mockError });

    const { result } = renderHook(() => useAuth());

    let response: any;
    await act(async () => {
      response = await result.current.signOut();
    });

    // Verificar que se retorna el error
    expect(response.error).toBeDefined();
  });
});

/**
 * PRUEBA 5: Obtención de perfil de usuario
 * 
 * DESCRIPCIÓN:
 * Verifica que getProfile obtiene correctamente los datos del perfil
 * desde la tabla profiles usando el user_id.
 */
describe('useAuth - GetProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('debe obtener perfil de usuario correctamente', async () => {
    const mockProfile = {
      id: 'user-xyz',
      username: 'testuser',
      email: 'test@ejemplo.com',
      created_at: '2024-01-01',
    };

    const mockSingle = jest.fn().mockResolvedValue({
      data: mockProfile,
      error: null,
    });

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: mockSingle,
        })),
      })),
    });

    const { result } = renderHook(() => useAuth());

    let response: any;
    await act(async () => {
      response = await result.current.getProfile('user-xyz');
    });

    // Verificar que se obtuvo el perfil
    expect(response.data).toEqual(mockProfile);
    expect(response.error).toBeNull();

    // Verificar consulta correcta
    expect(supabase.from).toHaveBeenCalledWith('profiles');
  });

  test('debe manejar error si el perfil no existe', async () => {
    const mockError = { message: 'Profile not found' };

    const mockSingle = jest.fn().mockResolvedValue({
      data: null,
      error: mockError,
    });

    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: mockSingle,
        })),
      })),
    });

    const { result } = renderHook(() => useAuth());

    let response: any;
    await act(async () => {
      response = await result.current.getProfile('nonexistent-id');
    });

    // Verificar que se retorna error
    expect(response.data).toBeNull();
    expect(response.error).toBeDefined();
  });
});

/**
 * RESUMEN DE PROBLEMAS IDENTIFICADOS Y SOLUCIONADOS:
 * 
 * 1. LOADING INFINITO SIN SESIÓN
 *    - Problema: Estado loading no se actualizaba a false si no había sesión
 *    - Impacto: Spinner infinito en la interfaz de usuario
 *    - Solución: Actualizar loading independientemente de si hay sesión
 * 
 * 2. INSERCIÓN DE ROL SIN USER_ID
 *    - Problema: Se intentaba insertar rol antes de crear el usuario
 *    - Impacto: Errores de foreign key en la base de datos
 *    - Solución: Esperar a que signUp retorne el user_id antes de insertar rol
 * 
 * 3. LOGIN SOLO CON EMAIL
 *    - Problema: No se permitía login con username
 *    - Impacto: Confusión del usuario (UI decía "Usuario o Email")
 *    - Solución: Implementar fallback de búsqueda por username en profiles
 * 
 * 4. MEMORY LEAKS EN SUBSCRIPTION
 *    - Problema: No se desuscribía del listener onAuthStateChange
 *    - Impacto: Memory leaks y comportamientos inesperados
 *    - Solución: Cleanup function en useEffect que llama a unsubscribe()
 * 
 * COBERTURA DE PRUEBAS:
 * - Estado inicial: 4 pruebas
 * - SignUp: 3 pruebas
 * - SignIn: 3 pruebas
 * - SignOut: 2 pruebas
 * - GetProfile: 2 pruebas
 * TOTAL: 14 pruebas
 */

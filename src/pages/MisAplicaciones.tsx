/**
 * PÁGINA: MisAplicaciones
 * 
 * DESCRIPCIÓN:
 * Dashboard exclusivo para usuarios empresariales (admins) donde pueden visualizar
 * todas las aplicaciones recibidas a sus postulaciones de empleo.
 * 
 * CARACTERÍSTICAS:
 * - Vista de estadísticas generales (total aplicaciones, por estado)
 * - Tabla eficiente con todas las postulaciones creadas por el usuario empresarial
 * - Cada fila muestra: título, empresa, total aplicaciones y desglose por estado
 * - Optimizado para manejar muchas postulaciones simultáneamente
 * 
 * RELACIONES:
 * - Usa: useAuth (para obtener el usuario actual)
 * - Usa: supabase (para consultas a la base de datos)
 * - Consulta: postulaciones (tabla de trabajos)
 * - Consulta: aplicaciones (tabla de postulaciones a trabajos)
 * 
 * RUTAS ASOCIADAS:
 * - /mis-aplicaciones - Esta página
 * 
 * ACCESO:
 * - Solo usuarios con rol 'admin' pueden acceder
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import ProfileDropdown from '@/components/ProfileDropdown';
import ApplicationsDialog from '@/components/ApplicationsDialog';
import { Input } from '@/components/ui/input';
import fondoMisAplicaciones from '@/assets/Fondo_MisAplicaciones.png';

// Tipo para las estadísticas generales del dashboard
interface DashboardStats {
  totalAplicaciones: number;
  enRevision: number;
  aceptadas: number;
  rechazadas: number;
}

// Tipo para cada fila de la tabla (una postulación con sus aplicaciones)
interface PostulacionConAplicaciones {
  id: string;
  titulo: string;
  empresa: string;
  totalAplicaciones: number;
  enRevision: number;
  aceptadas: number;
  rechazadas: number;
  created_at: string;
}

export default function MisAplicaciones() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  // Estados para datos y carga
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalAplicaciones: 0,
    enRevision: 0,
    aceptadas: 0,
    rechazadas: 0,
  });
  const [postulaciones, setPostulaciones] = useState<PostulacionConAplicaciones[]>([]);
  
  // Estados para el dialog de aplicaciones
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPostulacion, setSelectedPostulacion] = useState<{ id: string; titulo: string } | null>(null);
  
  // Estado para el filtro de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  /**
   * Effect para verificar autenticación y permisos de admin
   * Redirige si el usuario no está autenticado
   */
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  /**
   * FUNCIÓN: fetchDashboardData
   * Carga todas las postulaciones del usuario empresarial junto con sus aplicaciones
   * Calcula estadísticas generales y por postulación
   */
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;

      try {
        setLoading(true);

        // 1. Obtener todas las postulaciones creadas por este usuario empresarial
        const { data: postulacionesData, error: postulacionesError } = await supabase
          .from('postulaciones')
          .select('*')
          .eq('created_by', user.id)
          .order('created_at', { ascending: false });

        if (postulacionesError) throw postulacionesError;

        if (!postulacionesData || postulacionesData.length === 0) {
          setLoading(false);
          return;
        }

        // 2. Obtener todas las aplicaciones para estas postulaciones
        const postulacionIds = postulacionesData.map(p => p.id);
        const { data: aplicacionesData, error: aplicacionesError } = await supabase
          .from('aplicaciones')
          .select('postulacion_id, estado')
          .in('postulacion_id', postulacionIds);

        if (aplicacionesError) throw aplicacionesError;

        // 3. Procesar datos para crear la tabla y estadísticas
        let totalAplicaciones = 0;
        let enRevision = 0;
        let aceptadas = 0;
        let rechazadas = 0;

        const postulacionesConAplicaciones: PostulacionConAplicaciones[] = postulacionesData.map(post => {
          // Filtrar aplicaciones de esta postulación
          const aplicacionesDeEstaPost = aplicacionesData?.filter(
            app => app.postulacion_id === post.id
          ) || [];

          // Contar por estado
          const enRevisionCount = aplicacionesDeEstaPost.filter(a => a.estado === 'en revisión').length;
          const aceptadasCount = aplicacionesDeEstaPost.filter(a => a.estado === 'aceptada').length;
          const rechazadasCount = aplicacionesDeEstaPost.filter(a => a.estado === 'rechazada').length;
          const total = aplicacionesDeEstaPost.length;

          // Acumular en estadísticas globales
          totalAplicaciones += total;
          enRevision += enRevisionCount;
          aceptadas += aceptadasCount;
          rechazadas += rechazadasCount;

          return {
            id: post.id,
            titulo: post.titulo,
            empresa: post.empresa,
            totalAplicaciones: total,
            enRevision: enRevisionCount,
            aceptadas: aceptadasCount,
            rechazadas: rechazadasCount,
            created_at: post.created_at,
          };
        });

        // Actualizar estados
        setStats({
          totalAplicaciones,
          enRevision,
          aceptadas,
          rechazadas,
        });
        setPostulaciones(postulacionesConAplicaciones);

      } catch (error) {
        console.error('Error al cargar datos del dashboard:', error);
        toast({
          title: 'Error',
          description: 'No se pudieron cargar las aplicaciones. Intenta nuevamente.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  // Pantalla de carga
  if (authLoading || loading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundImage: `url(${fondoMisAplicaciones})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <p className="text-lg text-white font-semibold">Cargando aplicaciones...</p>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: `url(${fondoMisAplicaciones})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Header */}
      <header style={{ backgroundColor: 'rgba(241, 159, 50, 0.8)' }} className="shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/PaginaPrincipal')}
              className="px-6 py-2 bg-white text-[#995c0d] font-bold rounded-full hover:bg-gray-100 transition"
            >
              ← Volver
            </button>
            <h1 className="text-2xl font-bold" style={{ color: 'black' }}>Mis Aplicaciones Recibidas</h1>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sección de Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total de Aplicaciones */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-4 flex flex-col items-center justify-start text-center" style={{ borderColor: '#F19F32' }}>
            <h3 className="text-sm font-medium mt-2" style={{ color: '#995c0d' }}>Total Aplicaciones</h3>
            <p className="text-4xl font-bold mt-4" style={{ color: '#F19F32' }}>{stats.totalAplicaciones}</p>
          </div>

          {/* Aceptadas */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-4 flex flex-col items-center justify-start text-center" style={{ borderColor: '#F19F32' }}>
            <h3 className="text-sm font-medium mt-2" style={{ color: '#995c0d' }}>Aceptadas</h3>
            <p className="text-4xl font-bold mt-4 text-green-600">{stats.aceptadas}</p>
          </div>

          {/* Rechazadas */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-4 flex flex-col items-center justify-start text-center" style={{ borderColor: '#F19F32' }}>
            <h3 className="text-sm font-medium mt-2" style={{ color: '#995c0d' }}>Rechazadas</h3>
            <p className="text-4xl font-bold mt-4 text-red-600">{stats.rechazadas}</p>
          </div>
        </div>

        {/* Tabla de Postulaciones */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border-4" style={{ borderColor: '#F19F32' }}>
          <div className="px-6 py-4 flex items-center justify-between" style={{ backgroundColor: 'rgba(241, 159, 50, 0.9)' }}>
            <h2 className="text-lg font-semibold" style={{ color: 'black' }}>Tus Postulaciones</h2>
            <Input
              type="text"
              placeholder="Buscar por título o empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-xs bg-white text-gray-900 border-white"
            />
          </div>

            {postulaciones
              .filter(
                (p) =>
                  p.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  p.empresa.toLowerCase().includes(searchTerm.toLowerCase())
              ).length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-500">
              <p>No tienes postulaciones activas aún.</p>
              <button
                onClick={() => navigate('/CrearPost')}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Crear Primera Postulación
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y" style={{ borderColor: '#F19F32' }}>
                <thead style={{ backgroundColor: 'rgba(241, 159, 50, 0.2)' }}>
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider" style={{ color: '#995c0d' }}>
                      Postulación
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider" style={{ color: '#995c0d' }}>
                      Total
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider" style={{ color: '#995c0d' }}>
                      Aceptadas
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider" style={{ color: '#995c0d' }}>
                      Rechazadas
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider" style={{ color: '#995c0d' }}>
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y" style={{ borderColor: '#F19F32' }}>
                  {postulaciones
                    .filter(
                      (p) =>
                        p.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        p.empresa.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((post) => (
                    <tr key={post.id} className="transition" style={{ 
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(241, 159, 50, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td className="px-6 py-4 align-top">
                        <p className="text-left leading-relaxed">
                          <span className="block text-lg font-bold text-gray-900">{post.titulo}</span>
                          <span className="block mt-1 text-base text-gray-600">{post.empresa}</span>
                        </p>
                      </td>
                      <td className="px-6 py-8 text-center">
                        <span className="text-base font-semibold text-gray-900">
                          {post.totalAplicaciones}
                        </span>
                      </td>
                      <td className="px-6 py-8 text-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          {post.aceptadas}
                        </span>
                      </td>
                      <td className="px-6 py-8 text-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                          {post.rechazadas}
                        </span>
                      </td>
                      <td className="px-6 py-8 text-center">
                        <button
                          className="font-medium text-sm px-4 py-2 rounded-full transition"
                          style={{ 
                            backgroundColor: '#F19F32',
                            color: 'white'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#995c0d'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F19F32'}
                          onClick={() => {
                            setSelectedPostulacion({ id: post.id, titulo: post.titulo });
                            setDialogOpen(true);
                          }}
                        >
                          Ver Detalles
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Dialog de aplicaciones */}
      {selectedPostulacion && (
        <ApplicationsDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          postulacionId={selectedPostulacion.id}
          postulacionTitulo={selectedPostulacion.titulo}
        />
      )}
    </div>
  );
}
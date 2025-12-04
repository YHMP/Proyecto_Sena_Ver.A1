import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import MenuPaginaPrincipal from '@/components/MenuPaginaPrincipal';
import ProfileDropdown from '@/components/ProfileDropdown';
import JobCard from '@/components/JobCard';
import JobDetailDialog from '@/components/JobDetailDialog';
import { supabase } from '@/integrations/supabase/client';
import './PaginaPrincipal.css';

/**
 * COMPONENTE: PaginaPrincipal
 * 
 * FUNCIONALIDAD:
 * - Página principal protegida (requiere autenticación)
 * - Muestra información del usuario logueado
 * - Permite subir documentos
 * - Opción de cerrar sesión
 * 
 * PROTECCIÓN:
 * - Verifica si el usuario está autenticado
 * - Redirige a /login si no hay sesión
 */
export default function PaginaPrincipal() {
  const { user, loading, getProfile } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [postulaciones, setPostulaciones] = useState<any[]>([]);
  const [filteredPostulaciones, setFilteredPostulaciones] = useState<any[]>([]);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
      return;
    }

    if (user && !profile) {
      getProfile(user.id).then(({ data }) => {
        if (data) {
          setProfile(data);
        }
      });
      checkAdminRole();
      fetchPostulaciones();
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    filterPostulaciones();
  }, [searchQuery, postulaciones]);

  const checkAdminRole = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (!error && data) {
      setIsAdmin(true);
    }
  };

  const fetchPostulaciones = async () => {
    const { data, error } = await supabase
      .from('postulaciones')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching postulaciones:', error);
    } else {
      setPostulaciones(data || []);
    }
  };

  const filterPostulaciones = () => {
    if (!searchQuery.trim()) {
      setFilteredPostulaciones(postulaciones);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = postulaciones.filter(post =>
      post.titulo.toLowerCase().includes(query) ||
      post.empresa.toLowerCase().includes(query) ||
      post.ubicacion.toLowerCase().includes(query) ||
      post.tipo_empleo.toLowerCase().includes(query) ||
      (post.descripcion && post.descripcion.toLowerCase().includes(query))
    );
    setFilteredPostulaciones(filtered);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-lg">Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const toggleMenu = () => {
    setMenuAbierto(prev => !prev);
  };

  const irAFAQ = () => navigate('/FAQ');
  const irACrearPost = () => navigate('/CrearPost');
  const irAAboutUs = () => navigate('/AboutUs');

  return (
    <div className="paginaPrincipal">
      <button className="botonToggleMenu" onClick={toggleMenu}>
        🍔
      </button>
      <MenuPaginaPrincipal isOpen={menuAbierto} onClose={toggleMenu} />

      <header className="encabezado">
        <div className="contenedorBuscador">
          <input 
            type="search" 
            className="buscador" 
            placeholder="Buscar postulaciones..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="botonesSuperiores">
          <button className="botonMenu">Inicio</button>
          <button className="botonMenu" onClick={irAAboutUs}>Acerca de nosotros</button>
          <button className="botonMenu" onClick={irACrearPost}>Crear postulación de empleo</button>
          <button className="botonMenu" onClick={irAFAQ}>Preguntas frecuentes</button>
          <ProfileDropdown />
        </div>
      </header>

      <div className="contenido"></div>

      <main className="contenidoPrincipal">
        <h1>¡Bienvenido, {profile?.username || 'Usuario'}!</h1>
        <h6>Tu plataforma confiable para la contratación inteligente de personal. Nuestra plataforma busca crecer para dar el mejor servicio posible si se requiere encontrar un empleo de manera eficaz.</h6>
      </main>

      <main className="contenidoPrincipal">
        <h3>Habiendo podido publicar nuestra primera versión estable, planeamos poder dar a conocer todo tipo de empleos para cada sector!</h3>
      </main>

      {/* Sección de postulaciones */}
      <div style={{ 
        padding: '2rem', 
        maxWidth: '1400px', 
        margin: '0 auto',
      }}>
        <h3 style={{ 
          fontSize: '1.75rem', 
          fontWeight: 'bold', 
          color: '#fff',
          marginBottom: '1.5rem',
          textAlign: 'center'
        }}>
          Postulaciones Disponibles
        </h3>
        
        {filteredPostulaciones.length === 0 ? (
          <p className='AuxMensaje'>
            {searchQuery ? 'No se encontraron postulaciones que coincidan con tu búsqueda.' : 'No hay postulaciones disponibles en este momento.'}
          </p>
        ) : (
          <div style={{
            display: 'flex',
            gap: '1.25rem',
            overflowX: 'auto',
            paddingBottom: '1rem',
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(241, 159, 50, 0.7) rgba(0, 0, 0, 0.2)',
          }}>
            {filteredPostulaciones.map((job) => (
              <JobCard
                key={job.id}
                id={job.id}
                titulo={job.titulo}
                empresa={job.empresa}
                ubicacion={job.ubicacion}
                tipo_empleo={job.tipo_empleo}
                salario={job.salario}
                onClick={() => setSelectedJob(job)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedJob && user && (
        <JobDetailDialog
          job={selectedJob}
          userId={user.id}
          isAdmin={isAdmin}
          onClose={() => setSelectedJob(null)}
          onDelete={fetchPostulaciones}
        />
      )}
    </div>
  );
}

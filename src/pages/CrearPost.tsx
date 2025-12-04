/**
 * Página CrearPost - Creación de postulaciones de empleo (solo para usuarios empresariales)
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import MenuPaginaPrincipal from '@/components/MenuPaginaPrincipal';
import ProfileDropdown from '@/components/ProfileDropdown';
import CreateJobForm from '@/components/CreateJobForm';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import './CrearPost.css';

export default function CrearPost() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
      return;
    }

    if (user) {
      checkAdminRole();
    }
  }, [user, loading, navigate]);

  const checkAdminRole = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .rpc('has_role', { _user_id: user.id, _role: 'admin' });

    if (error) {
      console.error('Error checking role:', error);
      setIsAdmin(false);
    } else {
      setIsAdmin(data);
    }
    setCheckingRole(false);
  };

  const toggleMenu = () => setMenuAbierto(prev => !prev);
  const irAFAQ = () => navigate('/FAQ');
  const irAPaginaPrincipal = () => navigate('/PaginaPrincipal');
  const irAAboutUs = () => navigate('/AboutUs');

  if (loading || checkingRole) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <h2>Acceso Denegado</h2>
        <p>Solo usuarios empresariales pueden crear postulaciones de empleo.</p>
        <button onClick={irAPaginaPrincipal} style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}>
          Volver al Inicio
        </button>
      </div>
    );
  }

  return (
    <div className="paginaPrincipal">
      <button className="botonToggleMenu" onClick={toggleMenu}>
        🍔
      </button>
      <MenuPaginaPrincipal isOpen={menuAbierto} onClose={toggleMenu} />

      <header className="encabezado">
        <div className="contenedorBuscador">
          <input type="search" className="buscador" placeholder="Buscar:" />
        </div>

        <div className="botonesSuperiores">
          <button className="botonMenu" onClick={irAPaginaPrincipal}>Inicio</button>
          <button className="botonMenu" onClick={irAAboutUs}>Acerca de nosotros</button>
          <button className="botonMenu">Crear postulación de empleo</button>
          <button className="botonMenu" onClick={irAFAQ}>Preguntas frecuentes</button>
          <ProfileDropdown />
        </div>
      </header>

      <main className="contenidoPrincipalNuevaPostulacion" style={{ maxWidth: '800px', margin: '2rem auto' }}>
        <div style={{ 
          background: 'rgba(241, 159, 50, 0.9)', 
          padding: '2rem', 
          borderRadius: '16px',
          border: '2px solid rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#000', marginBottom: '1.5rem' }}>
            Crear Nueva Postulación
          </h2>
          <CreateJobForm userId={user.id} onSuccess={irAPaginaPrincipal} />
        </div>
      </main>
    </div>
  );
}

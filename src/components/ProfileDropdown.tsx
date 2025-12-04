/**
 * COMPONENTE: ProfileDropdown
 * 
 * DESCRIPCIÓN:
 * Dropdown del perfil de usuario que se muestra en el encabezado de la aplicación.
 * Permite acceder al perfil, documentos y cerrar sesión.
 * 
 * RELACIONES:
 * - Usa: useAuth (hook personalizado para autenticación)
 * - Usa: useNavigate (de react-router-dom para navegación)
 * - Usa: toast (de @/hooks/use-toast para notificaciones)
 * - Imagen: @/assets/perfil.png (imagen por defecto del perfil)
 * 
 * FUNCIONALIDAD:
 * - Muestra imagen de perfil clickeable
 * - Al hacer click, despliega menú con opciones
 * - Opciones: Mis Documentos, Mis Aplicaciones (solo admin), Cerrar Sesión
 * - Cierra el menú al hacer click fuera de él
 * - Maneja el cierre de sesión con confirmación visual
 * 
 * RUTAS ASOCIADAS:
 * - /MisDocumentos - Página de gestión de documentos
 * - /MisAplicaciones - Página de aplicaciones (solo usuarios admin)
 * - /login - Redirección después del logout
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import perfilImg from '@/assets/perfil.png';

export default function ProfileDropdown() {
  // Estado local para controlar si el dropdown está abierto o cerrado
  const [isOpen, setIsOpen] = useState(false);
  
  // Estado para verificar si el usuario es admin/empresarial
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Hook de autenticación que proporciona la función signOut y el usuario actual
  const { signOut, user } = useAuth();
  
  // Hook de navegación para redirigir a otras páginas
  const navigate = useNavigate();
  
  // Referencia al elemento del dropdown para detectar clicks fuera
  const dropdownRef = useRef<HTMLDivElement>(null);

  /**
   * Effect para verificar si el usuario tiene rol de admin
   * Consulta la tabla user_roles para determinar permisos
   */
  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .single();
      
      if (!error && data) {
        setIsAdmin(true);
      }
    };
    
    checkAdminRole();
  }, [user]);

  /**
   * Effect para cerrar el dropdown cuando se hace click fuera de él
   * Se ejecuta cuando el componente se monta y se limpia al desmontarse
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Si el click fue fuera del dropdown, cerrarlo
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    // Agregar listener al documento
    document.addEventListener('mousedown', handleClickOutside);
    
    // Cleanup: remover listener cuando el componente se desmonte
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /**
   * FUNCIÓN: handleLogout
   * Maneja el proceso de cierre de sesión del usuario
   * 
   * PROCESO:
   * 1. Llama a signOut() del hook useAuth
   * 2. Muestra notificación de error si falla
   * 3. Muestra notificación de éxito si funciona
   * 4. Redirige al usuario a /login
   */
  const handleLogout = async () => {
    const { error } = await signOut();
    
    if (error) {
      toast({
        title: 'Error',
        description: 'No se pudo cerrar sesión. Intenta nuevamente.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Sesión cerrada',
      description: 'Has cerrado sesión exitosamente.',
    });

    navigate('/login');
  };

  return (
    <div className="profile-dropdown" ref={dropdownRef}>
      {/* Botón de perfil con imagen */}
      <button 
        className="btn-perfil" 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Menú de perfil"
      >
        <img src={perfilImg} alt="Perfil" />
      </button>

      {/* Menú desplegable - solo se muestra si isOpen es true */}
      {isOpen && (
        <div className="dropdown-menu">
          {/* Opción: Mis Documentos */}
          <button onClick={() => navigate('/MisDocumentos')} className="dropdown-item">
            Mis Documentos
          </button>
          
          {/* Opción: Mis Aplicaciones - SOLO VISIBLE PARA USUARIOS EMPRESARIALES (ADMINS) */}
          {isAdmin && (
            <button onClick={() => navigate('/MisAplicaciones')} className="dropdown-item">
              Mis Aplicaciones
            </button>
          )}
          
          {/* Opción: Cerrar Sesión (con estilo especial) */}
          <button onClick={handleLogout} className="dropdown-item logout">
            Cerrar Sesión
          </button>
        </div>
      )}

      {/* Estilos en línea para el componente */}
      <style>{`
        .profile-dropdown {
          position: relative;
        }

        .btn-perfil {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid #fff;
          background-color: transparent;
          padding: 0;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .btn-perfil:hover {
          transform: scale(1.05);
        }

        .btn-perfil img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .dropdown-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 0.5rem;
          background-color: white;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          min-width: 180px;
          z-index: 1000;
          overflow: hidden;
        }

        .dropdown-item {
          width: 100%;
          padding: 0.75rem 1rem;
          text-align: left;
          background: none;
          border: none;
          cursor: pointer;
          color: #333;
          font-size: 0.9rem;
          transition: background-color 0.2s;
          display: block;
        }

        .dropdown-item:hover {
          background-color: #f5f5f5;
        }

        .dropdown-item.logout {
          color: #dc2626;
          border-top: 1px solid #e5e5e5;
        }

        .dropdown-item.logout:hover {
          background-color: #fee2e2;
        }
      `}</style>
    </div>
  );
}

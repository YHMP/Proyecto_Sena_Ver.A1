import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

/**
 * Componente de botón para cerrar sesión
 * 
 * FUNCIONAMIENTO:
 * 1. Usa el hook useAuth para acceder a la función signOut
 * 2. Al hacer clic, cierra la sesión del usuario
 * 3. Redirige a la página de login
 * 4. Muestra un mensaje de confirmación
 */
export default function LogOutButton() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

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
    <button onClick={handleLogout} className="button-logout">
      Cerrar Sesión
    </button>
  );
}

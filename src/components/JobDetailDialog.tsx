/**
 * COMPONENTE: JobDetailDialog
 * 
 * DESCRIPCIÓN:
 * Modal que muestra los detalles completos de una postulación de empleo.
 * Permite al usuario ver toda la información y aplicar a la oferta.
 * 
 * PROPS:
 * - job: Object - Objeto con toda la información de la postulación
 *   - id: string - ID único de la postulación
 *   - titulo: string - Título del puesto
 *   - empresa: string - Nombre de la empresa
 *   - ubicacion: string - Ubicación del trabajo
 *   - tipo_empleo: string - Tipo (Tiempo completo, Medio tiempo, etc.)
 *   - descripcion: string - Descripción detallada del puesto
 *   - requisitos?: string - Requisitos opcionales del puesto
 *   - salario?: string - Rango salarial opcional
 * - onClose: () => void - Función para cerrar el modal
 * - userId: string - ID del usuario autenticado
 * 
 * RELACIONES:
 * - Usado en: PaginaPrincipal
 * - Usa: ApplyDialog (para el proceso de aplicación)
 * - Iconos: lucide-react (X, MapPin, Clock, DollarSign)
 * 
 * FUNCIONALIDAD:
 * - Muestra información completa de la postulación
 * - Renderiza descripción y requisitos (si existen)
 * - Botón "Aplicar" abre ApplyDialog
 * - Click fuera del modal o en X cierra el diálogo
 * - Diseño con header sticky naranja y contenido scrolleable
 * 
 * FLUJO:
 * 1. Usuario hace click en JobCard
 * 2. Se muestra este modal con detalles
 * 3. Usuario puede cerrar o hacer click en "Aplicar"
 * 4. "Aplicar" cambia showApplyDialog a true
 * 5. Se renderiza ApplyDialog en lugar de este componente
 */

import React, { useState } from 'react';
import { X, Briefcase, MapPin, Clock, DollarSign, Trash2 } from 'lucide-react';
import ApplyDialog from './ApplyDialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Interface que define la estructura del objeto job
interface JobDetailDialogProps {
  job: {
    id: string;            // UUID de la postulación en BD
    titulo: string;        // Ej: "Desarrollador Full Stack"
    empresa: string;       // Ej: "Tech Company S.A."
    ubicacion: string;     // Ej: "Remoto" o "Lima, Perú"
    tipo_empleo: string;   // Ej: "Tiempo completo"
    descripcion: string;   // Texto largo con descripción del puesto
    requisitos?: string;   // Opcional: requisitos específicos
    salario?: string;      // Opcional: Ej: "$1000 - $2000"
    created_by: string;    // UUID del usuario que creó la postulación
  };
  onClose: () => void;     // Callback para cerrar el modal
  userId: string;          // UUID del usuario autenticado
  isAdmin: boolean;        // Si el usuario actual es admin
  onDelete: () => void;    // Callback para refrescar lista después de eliminar
}

export default function JobDetailDialog({ job, onClose, userId, isAdmin, onDelete }: JobDetailDialogProps) {
  const { toast } = useToast();
  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const canDelete = isAdmin && job.created_by === userId;

  const handleDelete = async () => {
    if (!canDelete) return;
    
    if (!confirm('¿Estás seguro de que deseas eliminar esta postulación?')) {
      return;
    }

    setIsDeleting(true);
    
    try {
      const { error } = await supabase
        .from('postulaciones')
        .delete()
        .eq('id', job.id);

      if (error) throw error;

      toast({
        title: "Postulación eliminada",
        description: "La postulación ha sido eliminada exitosamente.",
      });

      onClose();
      onDelete();
    } catch (error: any) {
      console.error('Error eliminando postulación:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar la postulación. Intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (showApplyDialog) {
    return <ApplyDialog job={job} userId={userId} onClose={() => setShowApplyDialog(false)} onBack={() => setShowApplyDialog(false)} />;
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          maxWidth: '650px',
          width: '100%',
          height: '90vh',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ 
          position: 'sticky', 
          top: 0, 
          background: 'linear-gradient(135deg, rgba(241, 159, 50, 0.95) 0%, rgba(241, 159, 50, 0.85) 100%)',
          padding: '1.5rem',
          borderRadius: '16px 16px 0 0',
          borderBottom: '2px solid rgba(0, 0, 0, 0.1)',
        }}>
          <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
            {canDelete && (
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                style={{
                  background: 'rgba(220, 38, 38, 0.9)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s',
                  opacity: isDeleting ? 0.5 : 1,
                }}
                onMouseEnter={(e) => !isDeleting && (e.currentTarget.style.background = 'rgba(220, 38, 38, 1)')}
                onMouseLeave={(e) => !isDeleting && (e.currentTarget.style.background = 'rgba(220, 38, 38, 0.9)')}
              >
                <Trash2 size={18} color="#fff" />
              </button>
            )}
            <button
              onClick={onClose}
              style={{
                background: 'rgba(0, 0, 0, 0.2)',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 0, 0, 0.3)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(0, 0, 0, 0.2)'}
            >
              <X size={20} color="#000" />
            </button>
          </div>
          
          <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#000', marginBottom: '0.5rem', paddingRight: '3rem' }}>
            {job.titulo}
          </h2>
          <p style={{ fontSize: '1.125rem', color: '#1a1a1a', fontWeight: '500' }}>
            {job.empresa}
          </p>
        </div>

        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: '1', minHeight: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#333' }}>
              <MapPin size={20} style={{ color: 'rgba(241, 159, 50, 1)' }} />
              <span style={{ fontSize: '1rem' }}>{job.ubicacion}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#333' }}>
              <Clock size={20} style={{ color: 'rgba(241, 159, 50, 1)' }} />
              <span style={{ fontSize: '1rem' }}>{job.tipo_empleo}</span>
            </div>
            {job.salario && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#333' }}>
                <DollarSign size={20} style={{ color: 'rgba(241, 159, 50, 1)' }} />
                <span style={{ fontSize: '1rem' }}>{job.salario}</span>
              </div>
            )}
          </div>

          <div style={{ borderTop: '2px solid rgba(0, 0, 0, 0.1)', paddingTop: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#000', marginBottom: '0.75rem' }}>
              Descripción
            </h3>
            <p style={{ color: '#000', lineHeight: '1.8', whiteSpace: 'pre-wrap', fontSize: '1rem' }}>
              {job.descripcion}
            </p>
          </div>

          {job.requisitos && (
            <div style={{ borderTop: '2px solid rgba(0, 0, 0, 0.1)', paddingTop: '1.5rem', marginBottom: '2rem', marginTop: '3rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#000', marginBottom: '0.75rem' }}>
                Requisitos
              </h3>
              <p style={{ color: '#000', lineHeight: '1.8', whiteSpace: 'pre-wrap', fontSize: '1rem' }}>
                {job.requisitos}
              </p>
            </div>
          )}

        </div>

        <div style={{ padding: '1.5rem', borderTop: '2px solid rgba(0, 0, 0, 0.1)', backgroundColor: '#fff', borderRadius: '0 0 16px 16px' }}>
          <button
            onClick={() => setShowApplyDialog(true)}
            style={{
              width: '100%',
              padding: '0.875rem',
              background: 'linear-gradient(135deg, rgba(241, 159, 50, 1) 0%, rgba(241, 139, 30, 1) 100%)',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            Aplicar a esta postulación
          </button>
        </div>
      </div>
    </div>
  );
}

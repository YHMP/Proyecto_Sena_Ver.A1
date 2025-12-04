/**
 * COMPONENTE: ApplicationsDialog
 * 
 * DESCRIPCIÓN:
 * Ventana emergente que muestra todas las aplicaciones recibidas para una postulación específica.
 * Permite a los usuarios empresariales visualizar y gestionar las aplicaciones.
 * 
 * CARACTERÍSTICAS:
 * - Lista todas las aplicaciones de la postulación seleccionada
 * - Muestra información del aplicante, documentos adjuntos y estado
 * - Permite cambiar el estado de cada aplicación (en revisión, aceptada, rechazada)
 * - Links directos a los documentos adjuntos
 * 
 * PROPS:
 * - open: boolean - Control del estado abierto/cerrado del dialog
 * - onOpenChange: función - Callback para cambiar el estado del dialog
 * - postulacionId: string - ID de la postulación
 * - postulacionTitulo: string - Título de la postulación para mostrar en el header
 */

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Loader2, FileText, User } from 'lucide-react';

// Tipo para las aplicaciones con información del usuario
interface AplicacionConUsuario {
  id: string;
  user_id: string;
  mensaje: string | null;
  estado: string;
  documento_ids: string[];
  created_at: string;
  username: string;
  documentos: { id: string; file_name: string; file_url: string }[];
}

interface ApplicationsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  postulacionId: string;
  postulacionTitulo: string;
}

export default function ApplicationsDialog({
  open,
  onOpenChange,
  postulacionId,
  postulacionTitulo,
}: ApplicationsDialogProps) {
  const [loading, setLoading] = useState(true);
  const [aplicaciones, setAplicaciones] = useState<AplicacionConUsuario[]>([]);

  /**
   * FUNCIÓN: fetchAplicaciones
   * Carga todas las aplicaciones para la postulación seleccionada
   * Incluye información del usuario y documentos adjuntos
   */
  useEffect(() => {
    const fetchAplicaciones = async () => {
      if (!open || !postulacionId) return;

      try {
        setLoading(true);

        // 1. Obtener todas las aplicaciones para esta postulación
        const { data: aplicacionesData, error: aplicacionesError } = await supabase
          .from('aplicaciones')
          .select('*')
          .eq('postulacion_id', postulacionId)
          .order('created_at', { ascending: false });

        if (aplicacionesError) throw aplicacionesError;

        if (!aplicacionesData || aplicacionesData.length === 0) {
          setAplicaciones([]);
          setLoading(false);
          return;
        }

        // 2. Obtener información de los usuarios
        const userIds = aplicacionesData.map(app => app.user_id);
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, username')
          .in('id', userIds);

        if (profilesError) throw profilesError;

        // 3. Obtener todos los documentos adjuntos
        const allDocumentIds = aplicacionesData.flatMap(app => app.documento_ids);
        const uniqueDocumentIds = [...new Set(allDocumentIds)];

        const { data: documentsData, error: documentsError } = await supabase
          .from('documents')
          .select('id, file_name, file_url')
          .in('id', uniqueDocumentIds);

        if (documentsError) throw documentsError;

        // 4. Combinar toda la información
        const aplicacionesConInfo: AplicacionConUsuario[] = aplicacionesData.map(app => {
          const profile = profilesData?.find(p => p.id === app.user_id);
          const docs = documentsData?.filter(doc => app.documento_ids.includes(doc.id)) || [];

          return {
            ...app,
            username: profile?.username || 'Usuario desconocido',
            documentos: docs,
          };
        });

        setAplicaciones(aplicacionesConInfo);
      } catch (error) {
        console.error('Error al cargar aplicaciones:', error);
        toast({
          title: 'Error',
          description: 'No se pudieron cargar las aplicaciones.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAplicaciones();
  }, [open, postulacionId]);

  /**
   * FUNCIÓN: handleEstadoChange
   * Actualiza el estado de una aplicación
   */
  const handleEstadoChange = async (aplicacionId: string, nuevoEstado: string) => {
    try {
      const { error } = await supabase
        .from('aplicaciones')
        .update({ estado: nuevoEstado })
        .eq('id', aplicacionId);

      if (error) throw error;

      // Actualizar el estado local
      setAplicaciones(prev =>
        prev.map(app =>
          app.id === aplicacionId ? { ...app, estado: nuevoEstado } : app
        )
      );

      toast({
        title: 'Estado actualizado',
        description: `La aplicación ha sido marcada como "${nuevoEstado}".`,
      });
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      toast({
        title: 'Error',
        description: 'No se pudo actualizar el estado de la aplicación.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-4xl max-h-[80vh] overflow-y-auto"
        style={{ borderColor: '#F19F32', borderWidth: '2px' }}
      >
        <DialogHeader 
          style={{ 
            backgroundColor: 'rgba(241, 159, 50, 0.9)',
            margin: '-1.5rem -1.5rem 1rem -1.5rem',
            padding: '1.5rem',
            borderRadius: '0.5rem 0.5rem 0 0'
          }}
        >
          <DialogTitle className="text-xl font-bold" style={{ color: 'black' }}>
            Aplicaciones Recibidas
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#F19F32' }} />
          </div>
        ) : aplicaciones.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No hay aplicaciones para esta postulación aún.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {aplicaciones.map((app) => (
              <div
                key={app.id}
                className="rounded-lg p-4 bg-gray-50"
                style={{ borderColor: '#F19F32', borderWidth: '1px', borderStyle: 'solid' }}
              >
                {/* Layout de dos columnas */}
                <div className="flex gap-4">
                  {/* Columna izquierda: información principal */}
                  <div className="flex-1">
                    {/* Información del usuario */}
                    <div className="flex items-center gap-2 mb-3">
                      <User className="h-5 w-5" style={{ color: '#995c0d' }} />
                      <span className="font-semibold text-gray-900">{app.username}</span>
                      <span className="text-sm text-gray-500">
                        {new Date(app.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Documentos adjuntos */}
                    <div className="mb-3">
                      {app.documentos.length > 0 ? (
                        <div className="space-y-1">
                          {app.documentos.map((doc) => (
                            <a
                              key={doc.id}
                              href={doc.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm hover:underline"
                              style={{ color: '#F19F32' }}
                              onMouseEnter={(e) => e.currentTarget.style.color = '#995c0d'}
                              onMouseLeave={(e) => e.currentTarget.style.color = '#F19F32'}
                            >
                              <FileText className="h-4 w-4" />
                              {doc.file_name}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">Sin documentos adjuntos</p>
                      )}
                    </div>

                    {/* Estado y acciones */}
                    <div className="flex items-center gap-3 mt-4">
                      <label className="text-sm font-medium text-gray-700">Estado:</label>
                      <select
                        value={app.estado}
                        onChange={(e) => handleEstadoChange(app.id, e.target.value)}
                        className="px-3 py-1.5 rounded-md text-sm focus:outline-none focus:ring-2"
                        style={{ 
                          borderColor: '#F19F32',
                          borderWidth: '1px',
                          borderStyle: 'solid'
                        }}
                        onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px rgba(241, 159, 50, 0.2)'}
                        onBlur={(e) => e.currentTarget.style.boxShadow = 'none'}
                      >
                        <option value="en revisión">En revisión</option>
                        <option value="aceptada">Aceptada</option>
                        <option value="rechazada">Rechazada</option>
                      </select>
                      <span
                        className={`ml-2 px-3 py-1 rounded-full text-xs font-medium ${
                          app.estado === 'aceptada'
                            ? 'bg-green-100 text-green-800'
                            : app.estado === 'rechazada'
                            ? 'bg-red-100 text-red-800'
                            : 'text-yellow-800'
                        }`}
                        style={app.estado === 'en revisión' ? { backgroundColor: 'rgba(241, 159, 50, 0.2)', color: '#995c0d' } : {}}
                      >
                        {app.estado}
                      </span>
                    </div>
                  </div>

                  {/* Columna derecha: mensaje del aplicante */}
                  {app.mensaje && (
                    <div className="flex-1 rounded-md p-3 bg-white" style={{ borderColor: '#F19F32', borderWidth: '1px', borderStyle: 'solid' }}>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {app.mensaje}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

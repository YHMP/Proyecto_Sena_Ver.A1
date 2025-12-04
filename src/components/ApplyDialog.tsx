/**
 * COMPONENTE: ApplyDialog
 * 
 * DESCRIPCIÓN:
 * Modal para aplicar a una postulación de empleo. Permite al usuario seleccionar
 * documentos previamente subidos y enviar una aplicación con mensaje opcional.
 * 
 * PROPS:
 * - job: Object - Información básica de la postulación
 *   - id: string - ID de la postulación
 *   - titulo: string - Título del puesto
 *   - empresa: string - Nombre de la empresa
 * - userId: string - ID del usuario que está aplicando
 * - onClose: () => void - Cierra el modal completamente
 * - onBack: () => void - Vuelve al modal de detalles del trabajo
 * 
 * ESTADO LOCAL:
 * - documents: Array - Lista de documentos del usuario desde tabla 'documents'
 * - selectedDocuments: string[] - Array de IDs de documentos seleccionados
 * - mensaje: string - Mensaje opcional del usuario para el empleador
 * - loading: boolean - Indica si se está enviando la aplicación
 * - loadingDocs: boolean - Indica si se están cargando los documentos
 * 
 * RELACIONES:
 * - Usado en: JobDetailDialog
 * - Usa: @/integrations/supabase/client (para queries)
 * - Usa: @/hooks/use-toast (para notificaciones)
 * - Iconos: lucide-react (X, FileText, CheckCircle)
 * 
 * FUNCIONALIDAD:
 * - Al montarse, carga documentos del usuario desde BD
 * - Muestra lista de documentos disponibles con checkbox
 * - Permite seleccionar/deseleccionar múltiples documentos
 * - Campo de texto opcional para mensaje al empleador
 * - Validación: al menos 1 documento debe estar seleccionado
 * - Al enviar: inserta registro en tabla 'aplicaciones'
 * - Muestra toast de éxito/error según resultado
 * 
 * TABLAS DE BD:
 * - Lee de: documents (WHERE user_id = userId)
 * - Escribe en: aplicaciones (INSERT nueva aplicación)
 * 
 * FLUJO:
 * 1. Usuario hace click en "Aplicar" desde JobDetailDialog
 * 2. Se muestra este modal con documentos del usuario
 * 3. Usuario selecciona documentos y escribe mensaje
 * 4. Click en "Enviar Aplicación" valida y guarda en BD
 * 5. Toast confirma éxito y cierra modal
 */

import React, { useState, useEffect } from 'react';
import { X, FileText, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

// Interface que define las props del componente
interface ApplyDialogProps {
  job: {
    id: string;        // UUID de la postulación
    titulo: string;    // Título para mostrar en el header
    empresa: string;   // Empresa para contexto
  };
  userId: string;      // UUID del usuario autenticado
  onClose: () => void; // Función para cerrar completamente
  onBack: () => void;  // Función para volver al diálogo anterior
}

export default function ApplyDialog({ job, userId, onClose, onBack }: ApplyDialogProps) {
  // Array de objetos documento con estructura: { id, file_name, file_type, file_url, ... }
  const [documents, setDocuments] = useState<any[]>([]);
  
  // Array de UUIDs de documentos seleccionados (se guarda en BD)
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);
  
  // String con el mensaje opcional del usuario
  const [mensaje, setMensaje] = useState('');
  
  // Boolean para mostrar estado de carga al enviar
  const [loading, setLoading] = useState(false);
  
  // Boolean para mostrar estado de carga inicial de documentos
  const [loadingDocs, setLoadingDocs] = useState(true);

  /**
   * EFFECT: Carga inicial de documentos
   * Se ejecuta una vez al montar el componente para obtener los documentos del usuario
   */
  useEffect(() => {
    fetchDocuments();
  }, []); // Array vacío = ejecutar solo al montar

  /**
   * FUNCIÓN: fetchDocuments
   * Obtiene todos los documentos del usuario desde la tabla 'documents'
   * 
   * PROCESO:
   * 1. Query SELECT * FROM documents WHERE user_id = userId
   * 2. Si hay error, muestra toast de error
   * 3. Si es exitoso, actualiza estado documents con data
   * 4. Finaliza estado de carga loadingDocs
   * 
   * NOTA: Las políticas RLS permiten al usuario ver solo sus propios documentos
   */
  const fetchDocuments = async () => {
    // Desestructurar data y error del resultado
    const { data, error } = await supabase
      .from('documents')
      .select('*')                    // Seleccionar todas las columnas
      .eq('user_id', userId)          // Filtrar por user_id del usuario autenticado
      .order('uploaded_at', { ascending: false }); // Ordenar por más reciente primero

    if (error) {
      console.error('Error fetching documents:', error);
      toast({ 
        title: 'Error', 
        description: 'No se pudieron cargar los documentos', 
        variant: 'destructive' 
      });
    } else {
      // Filtrar para obtener solo el documento más reciente de cada nombre
      const uniqueDocuments = (data || []).reduce((acc: any[], doc: any) => {
        // Verificar si ya existe un documento con ese nombre
        const exists = acc.find(d => d.file_name === doc.file_name);
        if (!exists) {
          // Si no existe, agregarlo (será el más reciente por el ordenamiento)
          acc.push(doc);
        }
        return acc;
      }, []);
      
      setDocuments(uniqueDocuments);
    }
    // Finalizar estado de carga de documentos
    setLoadingDocs(false);
  };

  /**
   * FUNCIÓN: toggleDocument
   * Agrega o quita un documento del array de seleccionados
   * 
   * @param docId - UUID del documento a togglear
   * 
   * LÓGICA:
   * - Si el ID ya está en el array, lo remueve (filter)
   * - Si el ID no está, lo agrega (spread operator)
   */
  const toggleDocument = (docId: string) => {
    setSelectedDocuments(prev =>
      prev.includes(docId)           // ¿El ID ya está seleccionado?
        ? prev.filter(id => id !== docId)  // Sí: removerlo del array
        : [...prev, docId]                 // No: agregarlo al array
    );
  };

  /**
   * FUNCIÓN: handleSubmit
   * Envía la aplicación a la postulación de empleo
   * 
   * PROCESO:
   * 1. Valida que al menos 1 documento esté seleccionado
   * 2. Activa estado de loading
   * 3. Inserta registro en tabla 'aplicaciones' con:
   *    - postulacion_id: ID de la oferta
   *    - user_id: ID del usuario
   *    - mensaje: texto opcional (null si está vacío)
   *    - documento_ids: array de UUIDs seleccionados
   *    - estado: 'en revisión' (valor por defecto)
   * 4. Desactiva loading
   * 5. Muestra toast de éxito o error
   * 6. Si es exitoso, cierra el modal
   * 
   * MANEJO DE ERRORES:
   * - Sin documentos: toast de advertencia sin cerrar modal
   * - Error de BD: toast destructive y mantiene modal abierto
   * - Éxito: toast success y cierra modal
   */
  const handleSubmit = async () => {
    // Validación: verificar que haya al menos 1 documento seleccionado
    if (selectedDocuments.length === 0) {
      toast({ 
        title: 'Atención', 
        description: 'Debes seleccionar al menos un documento', 
        variant: 'destructive' 
      });
      return; // Detener ejecución si no hay documentos
    }

    setLoading(true); // Activar indicador de carga
    
    // Insertar nueva aplicación en la tabla 'aplicaciones'
    const { error } = await supabase
      .from('aplicaciones')
      .insert({
        postulacion_id: job.id,                    // Foreign key a postulaciones
        user_id: userId,                           // Foreign key a auth.users
        mensaje: mensaje.trim() || null,           // null si el mensaje está vacío
        documento_ids: selectedDocuments,          // Array de UUIDs
        estado: 'en revisión',                     // Estado inicial por defecto
      });

    setLoading(false); // Desactivar indicador de carga

    // Manejar resultado de la inserción
    if (error) {
      console.error('Error applying:', error);
      toast({ 
        title: 'Error', 
        description: 'No se pudo enviar la aplicación', 
        variant: 'destructive' 
      });
    } else {
      // Aplicación enviada exitosamente
      toast({ 
        title: 'Éxito', 
        description: '¡Aplicación enviada correctamente!', 
        variant: 'success' 
      });
      onClose(); // Cerrar el modal
    }
  };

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
        zIndex: 1001,
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          maxWidth: '550px',
          width: '100%',
          maxHeight: '90vh',
          overflow: 'auto',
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
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'rgba(0, 0, 0, 0.2)',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={20} color="#000" />
          </button>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#000', marginBottom: '0.5rem', paddingRight: '3rem' }}>
            Aplicar a {job.titulo}
          </h2>
          <p style={{ fontSize: '1rem', color: '#1a1a1a' }}>
            {job.empresa}
          </p>
        </div>

        <div style={{ padding: '1.5rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontWeight: 'bold', color: '#000', marginBottom: '0.75rem', fontSize: '1rem' }}>
              Selecciona tus documentos:
            </label>
            
            {loadingDocs ? (
              <p style={{ color: '#666' }}>Cargando documentos...</p>
            ) : documents.length === 0 ? (
              <p style={{ color: '#666', fontSize: '0.875rem' }}>
                No tienes documentos. Ve a "Mis Documentos" para subir tus archivos.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => toggleDocument(doc.id)}
                    style={{
                      background: selectedDocuments.includes(doc.id) 
                        ? 'rgba(241, 159, 50, 0.3)' 
                        : 'rgba(255, 255, 255, 0.7)',
                      border: selectedDocuments.includes(doc.id)
                        ? '2px solid rgba(241, 159, 50, 1)'
                        : '2px solid rgba(0, 0, 0, 0.1)',
                      borderRadius: '8px',
                      padding: '0.875rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <FileText size={20} color="#000" />
                      <span style={{ color: '#000', fontWeight: '500' }}>{doc.file_name}</span>
                    </div>
                    {selectedDocuments.includes(doc.id) && <CheckCircle size={20} color="rgba(241, 159, 50, 1)" />}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontWeight: 'bold', color: '#000', marginBottom: '0.75rem', fontSize: '1rem' }}>
              Mensaje adicional (opcional):
            </label>
            <textarea
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Escribe un mensaje para el empleador..."
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '0.75rem',
                border: '2px solid rgba(0, 0, 0, 0.1)',
                borderRadius: '8px',
                fontSize: '1rem',
                resize: 'vertical',
                color: '#000',
                backgroundColor: '#fff',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={onBack}
              style={{
                flex: 1,
                padding: '0.875rem',
                background: '#fff',
                color: '#000',
                border: '2px solid rgba(0, 0, 0, 0.2)',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              Volver
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || selectedDocuments.length === 0}
              style={{
                flex: 1,
                padding: '0.875rem',
                background: selectedDocuments.length === 0 
                  ? 'rgba(200, 200, 200, 0.5)' 
                  : 'linear-gradient(135deg, rgba(241, 159, 50, 1) 0%, rgba(241, 139, 30, 1) 100%)',
                color: '#000',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: selectedDocuments.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Enviando...' : 'Enviar Aplicación'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

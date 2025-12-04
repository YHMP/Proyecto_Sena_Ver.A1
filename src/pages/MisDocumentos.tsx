import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { ArrowLeft, Upload, FileText } from 'lucide-react';
import './MisDocumentos.css';

export default function MisDocumentos() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [documentFile, setDocumentFile] = useState<File | null>(null);

  // Form fields
  const [country, setCountry] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
      return;
    }

    if (user && !profile) {
      loadProfile();
    }
  }, [user, loading, navigate]);

  const loadProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user!.id)
        .single();

      if (error) throw error;

      if (data) {
        setProfile(data);
        setCountry(data.country || '');
        setAddress(data.address || '');
        setBio(data.bio || '');
        setAge(data.age?.toString() || '');
        setPhone(data.phone || '');

        if (data.document_url) {
          await ensureProfileDocumentRegistered(user!.id, data.document_url);
        }
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'No se pudo cargar el perfil',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const ensureProfileDocumentRegistered = async (
    userId: string,
    documentUrl: string | null
  ) => {
    if (!documentUrl) return;

    try {
      // Intentar insertar directamente, ignorando conflictos
      const { error: insertError } = await supabase.from('documents').insert({
        file_name: 'Documento principal',
        file_type: 'resume',
        file_size: null,
        file_url: documentUrl,
        user_id: userId,
      });

      // Ignorar error de duplicado (código 23505)
      if (insertError && !insertError.message.includes('duplicate')) {
        console.error('Error registrando documento de perfil:', insertError);
      }
    } catch (err) {
      console.error('Error general registrando documento de perfil:', err);
    }
  };

  const handleDocumentUpload = async (file: File) => {
    if (!user) return null;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/document.${fileExt}`;

      // Delete old document in storage if exists
      if (profile?.document_url) {
        const oldPath = profile.document_url.split('/').pop();
        if (oldPath) {
          await supabase.storage
            .from('profile-documents')
            .remove([`${user.id}/${oldPath}`]);
        }
      }

      const { error: uploadError } = await supabase.storage
        .from('profile-documents')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('profile-documents')
        .getPublicUrl(fileName);

      const publicUrl = data.publicUrl;

      // Registrar el documento en la tabla documents para que aparezca al aplicar a una postulación
      // Determinar tipo lógico del archivo para cumplir con la restricción documents_file_type_check
      let logicalType: string = 'other';
      const ext = (fileExt || '').toLowerCase();
      if (['pdf', 'doc', 'docx'].includes(ext)) {
        logicalType = 'resume';
      }

      const { error: insertError } = await supabase.from('documents').insert({
        file_name: file.name,
        file_type: logicalType,
        file_size: file.size,
        file_url: publicUrl,
        user_id: user.id,
      });

      if (insertError) throw insertError;

      return publicUrl;
    } catch (error: any) {
      console.error('Error al subir documento de perfil:', error);
      toast({
        title: 'Error',
        description: 'No se pudo subir y registrar el documento',
        variant: 'destructive',
      });
      return null;
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      let documentUrl = profile?.document_url;

      // Upload document if a new one was selected
      if (documentFile) {
        const uploadedUrl = await handleDocumentUpload(documentFile);
        if (uploadedUrl) {
          documentUrl = uploadedUrl;
        }
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          country,
          address,
          bio,
          age: age ? parseInt(age) : null,
          phone,
          document_url: documentUrl,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: 'Éxito',
        description: 'Perfil actualizado correctamente',
      });

      loadProfile();
      setDocumentFile(null);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo actualizar el perfil',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || isLoading) {
    return (
      <div className="misDocumentos" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontSize: '1.125rem' }}>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="misDocumentos">
      <div className="contenedorPrincipal">
        <button
          className="botonVolver"
          onClick={() => navigate('/PaginaPrincipal')}
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>

        <div className="tarjetaFormulario">
          <h1 className="tituloPrincipal">
            Mis Documentos y Perfil
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                <div>
                  <Input
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Ej: México, Colombia, España..."
                    className="campoEntrada"
                  />
                </div>

                <div>
                  <Input
                    id="age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Ej: 25"
                    min="18"
                    max="100"
                    className="campoEntrada"
                  />
                </div>
              </div>
            </div>

            <div>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ej: +52 123 456 7890"
                className="campoEntrada"
              />
            </div>

            <div>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Calle, ciudad, código postal..."
                className="campoEntrada"
              />
            </div>

            <div>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Cuéntanos sobre ti, tu experiencia profesional..."
                className="campoTextarea"
                style={{ minHeight: '120px' }}
              />
            </div>

            <div className="separador">
               <label htmlFor="document" className="etiqueta">Tu documento Principal de ser un PDF, máx de 5MB.</label>
               {profile?.document_url && (
                 <div className="enlaceDocumento" aria-label="Documento guardado en tu cuenta">
                   <FileText className="h-6 w-6" style={{ color: '#000' }} />
                   <div className="enlaceDocumentoTexto">
                     <span className="enlaceDocumentoTitulo">Documento guardado</span>
                     <a
                       href={profile.document_url}
                       target="_blank"
                       rel="noopener noreferrer"
                     >
                       Abrir en una nueva pestaña
                     </a>
                   </div>
                 </div>
               )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <Input
                  id="document"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 5 * 1024 * 1024) {
                        toast({
                          title: 'Error',
                          description: 'El archivo no debe superar 5MB',
                          variant: 'destructive',
                        });
                        return;
                      }
                      setDocumentFile(file);
                    }
                  }}
                  className="campoEntrada"
                />
                {documentFile && (
                  <div className="archivoSeleccionado">
                    <Upload className="h-4 w-4" />
                    <span>{documentFile.name}</span>
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
              <p className="textoAyudaDocumento">
                Tu documento principal se guarda en tu cuenta. Haz clic para verlo o selecciona un nuevo archivo para reemplazarlo.
              </p>
            </div>

            <div className="botonesAccion">
              <button
                className="botonCancelar"
                onClick={() => navigate('/PaginaPrincipal')}
                disabled={isSaving}
              >
                Cancelar
              </button>
              <button 
                className="botonGuardar"
                onClick={handleSave} 
                disabled={isSaving}
              >
                {isSaving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

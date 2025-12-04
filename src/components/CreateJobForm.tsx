/**
 * COMPONENTE: CreateJobForm
 * 
 * DESCRIPCIÓN:
 * Formulario para que los usuarios administradores (empresariales) creen nuevas
 * postulaciones de empleo en la plataforma.
 * 
 * PROPS:
 * - userId: string - ID del usuario que está creando la postulación
 * - onSuccess: () => void - Callback ejecutado después de crear exitosamente
 * 
 * RELACIONES:
 * - Usado en: Crear_post (página de creación de postulaciones)
 * - Tabla Supabase: postulaciones (INSERT)
 * - Hook: toast (para notificaciones)
 * - Cliente: supabase (para operaciones de base de datos)
 * 
 * CAMPOS DEL FORMULARIO:
 * - titulo: Título del puesto (requerido)
 * - empresa: Nombre de la empresa (requerido)
 * - ubicacion: Ciudad, País (requerido)
 * - tipo_empleo: Select con opciones predefinidas (requerido)
 * - salario: Rango salarial (opcional)
 * - descripcion: Descripción detallada del puesto (requerido, textarea)
 * - requisitos: Requisitos del candidato (opcional, textarea)
 * 
 * VALIDACIÓN:
 * - Validación básica de campos requeridos antes del envío
 * - Muestra toast de error si faltan campos obligatorios
 * 
 * FLUJO:
 * 1. Usuario admin completa el formulario
 * 2. Al enviar: valida campos requeridos
 * 3. Inserta en tabla postulaciones con created_by = userId
 * 4. Si éxito: toast de confirmación + onSuccess() (navega a inicio)
 * 5. Si error: toast de error y permanece en el formulario
 * 
 * TABLA AFECTADA:
 * - public.postulaciones (INSERT con RLS policy para admins)
 */

import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface CreateJobFormProps {
  userId: string;
  onSuccess: () => void;
}

export default function CreateJobForm({ userId, onSuccess }: CreateJobFormProps) {
  // Estado del formulario con todos los campos
  const [formData, setFormData] = useState({
    titulo: '',
    empresa: '',
    ubicacion: '',
    tipo_empleo: '',
    descripcion: '',
    requisitos: '',
    salario: '',
  });
  // Estado de carga durante el envío
  const [loading, setLoading] = useState(false);

  /**
   * FUNCIÓN: handleChange
   * Maneja los cambios en cualquier campo del formulario
   * Actualiza el estado formData con el nuevo valor
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  /**
   * FUNCIÓN: handleSubmit
   * Maneja el envío del formulario
   * 
   * PROCESO:
   * 1. Valida que todos los campos requeridos estén completos
   * 2. Inserta la postulación en Supabase (tabla postulaciones)
   * 3. Muestra toast de éxito/error según el resultado
   * 4. Si éxito: ejecuta onSuccess() para navegar de vuelta
   * 
   * @param e - Evento del formulario
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validación de campos requeridos
    if (!formData.titulo || !formData.empresa || !formData.ubicacion || !formData.tipo_empleo || !formData.descripcion) {
      toast({ title: 'Error', description: 'Por favor completa todos los campos requeridos', variant: 'destructive' });
      return;
    }

    setLoading(true);

    // Insertar la postulación en Supabase
    const { error } = await supabase
      .from('postulaciones')
      .insert({
        ...formData,
        created_by: userId,
        salario: formData.salario || null,
        requisitos: formData.requisitos || null,
      });

    setLoading(false);

    if (error) {
      console.error('Error creating job:', error);
      toast({ title: 'Error', description: 'No se pudo crear la postulación', variant: 'destructive' });
    } else {
      toast({ title: 'Éxito', description: '¡Postulación creada correctamente!', variant: 'default' });
      onSuccess();
    }
  };

  // Estilos reutilizables para los inputs
  const inputStyle = {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid rgba(0, 0, 0, 0.1)',
    borderRadius: '8px',
    fontSize: '1rem',
    background: '#fff',
    color: '#000',
  };

  // Estilos para las etiquetas
  const labelStyle = {
    display: 'block',
    fontWeight: 'bold' as const,
    color: '#000',
    marginBottom: '0.5rem',
    fontSize: '1rem',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <label style={labelStyle}>Título de la postulación *</label>
        <input
          type="text"
          name="titulo"
          value={formData.titulo}
          onChange={handleChange}
          placeholder="Ej: Desarrollador Full Stack"
          style={inputStyle}
          required
        />
      </div>

      <div>
        <label style={labelStyle}>Empresa *</label>
        <input
          type="text"
          name="empresa"
          value={formData.empresa}
          onChange={handleChange}
          placeholder="Nombre de la empresa"
          style={inputStyle}
          required
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        <div>
          <label style={labelStyle}>Ubicación *</label>
          <input
            type="text"
            name="ubicacion"
            value={formData.ubicacion}
            onChange={handleChange}
            placeholder="Ciudad, País"
            style={inputStyle}
            required
          />
        </div>

        <div>
          <label style={labelStyle}>Tipo de empleo *</label>
          <select
            name="tipo_empleo"
            value={formData.tipo_empleo}
            onChange={handleChange}
            style={inputStyle}
            required
          >
            <option value="">Selecciona...</option>
            <option value="Tiempo completo">Tiempo completo</option>
            <option value="Medio tiempo">Medio tiempo</option>
            <option value="Por contrato">Por contrato</option>
            <option value="Freelance">Freelance</option>
            <option value="Pasantía">Pasantía</option>
          </select>
        </div>
      </div>

      <div>
        <label style={labelStyle}>Salario (opcional)</label>
        <input
          type="text"
          name="salario"
          value={formData.salario}
          onChange={handleChange}
          placeholder="Ej: $30,000 - $50,000 USD"
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>Descripción del puesto *</label>
        <textarea
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          placeholder="Describe las responsabilidades y características del puesto..."
          style={{ ...inputStyle, minHeight: '120px', resize: 'vertical' }}
          required
        />
      </div>

      <div>
        <label style={labelStyle}>Requisitos (opcional)</label>
        <textarea
          name="requisitos"
          value={formData.requisitos}
          onChange={handleChange}
          placeholder="Lista los requisitos para el puesto..."
          style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          padding: '1rem',
          background: loading 
            ? 'rgba(200, 200, 200, 0.5)' 
            : 'linear-gradient(135deg, rgba(30, 58, 138, 1) 0%, rgba(30, 64, 175, 1) 100%)',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1.125rem',
          fontWeight: 'bold',
          cursor: loading ? 'not-allowed' : 'pointer',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={(e) => !loading && (e.currentTarget.style.transform = 'translateY(-2px)')}
        onMouseLeave={(e) => !loading && (e.currentTarget.style.transform = 'translateY(0)')}
      >
        {loading ? 'Creando...' : 'Crear Postulación'}
      </button>
    </form>
  );
}

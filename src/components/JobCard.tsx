/**
 * COMPONENTE: JobCard
 * 
 * DESCRIPCIÓN:
 * Tarjeta individual de postulación de empleo mostrada en el feed principal.
 * Diseño inspirado en Steam con banner horizontal y estilo minimalista.
 * 
 * PROPS:
 * - id: string - ID único de la postulación
 * - titulo: string - Título del puesto
 * - empresa: string - Nombre de la empresa
 * - ubicacion: string - Ubicación del trabajo
 * - tipo_empleo: string - Tipo (Tiempo completo, Medio tiempo, etc.)
 * - salario: string (opcional) - Rango salarial
 * - onClick: () => void - Función llamada al hacer click
 * 
 * RELACIONES:
 * - Usado en: PaginaPrincipal (mostrados en un scroll horizontal)
 * - Iconos: lucide-react (Briefcase, MapPin, Clock)
 * - Al hacer click: abre JobDetailDialog con información completa
 * - Datos de: tabla postulaciones en Supabase
 * 
 * FUNCIONALIDAD:
 * - Muestra información resumida de la postulación
 * - Efecto hover: elevación y sombra
 * - Clickeable para ver detalles completos
 * - Diseño responsive con ancho mínimo 350px
 * - Gradiente de fondo con colores de la marca
 * 
 * ESTILO:
 * - Fondo: gradiente naranja (rgba(241, 159, 50))
 * - Altura fija: 140px
 * - Animación de hover: translateY(-4px)
 */

import React from 'react';
import { Briefcase, MapPin, Clock } from 'lucide-react';

// Interface que define las props del componente
interface JobCardProps {
  id: string;
  titulo: string;
  empresa: string;
  ubicacion: string;
  tipo_empleo: string;
  salario?: string;  // Opcional
  onClick: () => void;
}

export default function JobCard({ titulo, empresa, ubicacion, tipo_empleo, salario, onClick }: JobCardProps) {
  return (
    <div
      onClick={onClick}
      className="job-card"
      style={{
        minWidth: '350px',
        height: '140px',
        background: 'linear-gradient(135deg, rgba(241, 159, 50, 0.9) 0%, rgba(241, 159, 50, 0.7) 100%)',
        borderRadius: '12px',
        padding: '1.25rem',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        border: '2px solid rgba(0, 0, 0, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
      onMouseEnter={(e) => {
        // Efecto hover: elevar y agregar sombra
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.2)';
      }}
      onMouseLeave={(e) => {
        // Restablecer al estado original
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Sección superior: Título y empresa */}
      <div>
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          color: '#000',
          marginBottom: '0.5rem',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {titulo}
        </h3>
        <p style={{ 
          fontSize: '1rem', 
          color: '#1a1a1a',
          marginBottom: '0.75rem',
          fontWeight: '500'
        }}>
          {empresa}
        </p>
      </div>
      
      {/* Sección inferior: Iconos con información adicional */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.875rem', color: '#2a2a2a' }}>
        {/* Ubicación */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <MapPin size={16} />
          <span>{ubicacion}</span>
        </div>
        
        {/* Tipo de empleo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Clock size={16} />
          <span>{tipo_empleo}</span>
        </div>
        
        {/* Salario (solo si está definido) */}
        {salario && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Briefcase size={16} />
            <span>{salario}</span>
          </div>
        )}
      </div>
    </div>
  );
}

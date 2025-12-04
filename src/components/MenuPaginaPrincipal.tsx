/**
 * Componente MenuPaginaPrincipal
 * Menú lateral navegable con opciones de configuración
 */
import React from 'react';
import './MenuPaginaPrincipal.css';
import logoContrataPlus from '@/assets/perfil.png';

interface MenuPaginaPrincipalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MenuPaginaPrincipal({ isOpen, onClose }: MenuPaginaPrincipalProps) {
  return (
    <div className={`menuLateral ${isOpen ? 'abierto' : 'cerrado'}`}>
      <div className="menuCentro">
        <ul className="menuLista">
          <h3>- opciones -</h3>
          <li>Revisados recientemente</li>
          <li>Búsqueda de postulaciones</li>
          <li>Filtrar por empresas</li>
          <li>Configuración</li>
        </ul>
      </div>

      <div className="logoContainer">
        <img src={logoContrataPlus} alt="Logo de ContrataPlus" />
      </div>
    </div>
  );
}

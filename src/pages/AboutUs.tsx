/**
 * Página AboutUs - Información sobre la plataforma ContrataPlus
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import MenuPaginaPrincipal from '@/components/MenuPaginaPrincipal';
import ProfileDropdown from '@/components/ProfileDropdown';
import './AboutUs.css';

export default function AboutUs() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  const toggleMenu = () => setMenuAbierto(prev => !prev);
  const irAPaginaPrincipal = () => navigate('/PaginaPrincipal');
  const irACrearPost = () => navigate('/CrearPost');
  const irAFAQ = () => navigate('/FAQ');

  if (loading || !user) return null;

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
          <button className="botonMenu">Acerca de nosotros</button>
          <button className="botonMenu" onClick={irACrearPost}>Crear postulación de empleo</button>
          <button className="botonMenu" onClick={irAFAQ}>Preguntas frecuentes</button>
          <ProfileDropdown />
        </div>
      </header>

      <main className="contenidoPrincipal">
        <div className="aboutUsContainer">
          {/* Título principal */}
          <h1 className="aboutUsTitle">----- IᑎᖴOᖇᗰᗩᑕIóᑎ ᔕOᗷᖇE ᑎᑌEᔕTᖇᗩ ᑭᒪᗩTᗩᖴOᖇᗰᗩ -----</h1>
        </div>
        {/* Contenido de texto simple */}
        <div className="textContent">
          <h2>ᑎᑌEᔕTᖇO EᑫᑌIᑭO ᗪE ᗪEᔕᗩᖇᖇOᒪᒪO</h2>
             GᖇᗩᑕIᗩᔕ ᗩ ᑎᑌEᔕTᖇOᔕ ᑕOᑎTIᑎᑌOᔕ EᔕᖴᑌEᖇᘔOᔕ, ᕼEᗰOᔕ ᑭOᗪIᗪO ᒪᒪEGᗩᖇ ᕼᗩᔕTᗩ ᑎᑌEᔕTᖇᗩ ETᗩᑭᗩ ᗪE ᗪEᔕᗩᖇᖇOᒪᒪO ᗩᑕTᑌᗩᒪ GᖇᗩᑕIᗩᔕ 
            GᖇᗩᑕIᗩᔕ ᗩᒪ EᔕᖴᑌEᖇᘔO ᗪE ᑌᑎ ᖇEᗪᑌᑕIᗪO EᑫᑌIᑭO ᗪE ᗪEᔕᗩᖇᖇOᒪᒪᗩᗪOᖇEᔕ ᑫᑌE, ᗩ ᑭᗩᖇTIᖇ ᗪE ᑌᑎᗩ ᑎEᑕEᔕIᗪᗩᗪ
            ᑕᗩᗪᗩ ᐯEᘔ ᗰáᔕ EᒪOᑕᑌEᑎTE, ᗪEᑕIᗪIEᖇOᑎ ᑕᖇEᗩᖇ ᑕOᑎTᖇᗩTᗩᑭᒪᑌᔕ.
        </div>
        <div className='textContent'>
          TEᑎIEᑎᗪO Eᑎ ᑕᑌEᑎTᗩ ᑎᑌEᔕTᖇOᔕ ᐯᗩᒪOᖇEᔕ, éᔕTE Eᔕ ᑎᑌEᔕTᖇO ᒪOGO OᖴIᑕIᗩᒪ:
        </div>
        <div className='imageContent'>
          <img src="src/assets/favicon.jpg" alt="ContrataPlus-logo"/>
        </div>
      </main>
    </div>
  );
}

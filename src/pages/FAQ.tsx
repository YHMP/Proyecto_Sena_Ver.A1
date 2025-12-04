/**
 * Página FAQ - Preguntas frecuentes sobre la plataforma
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import MenuPaginaPrincipal from '@/components/MenuPaginaPrincipal';
import ProfileDropdown from '@/components/ProfileDropdown';
import './FAQ.css';

export default function FAQ() {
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
  const irAAboutUs = () => navigate('/AboutUs');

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
          <button className="botonMenu" onClick={irAAboutUs}>Acerca de nosotros</button>
          <button className="botonMenu" onClick={irACrearPost}>Crear postulación de empleo</button>
          <button className="botonMenu">Preguntas frecuentes</button>
          <ProfileDropdown />
        </div>
      </header>

      <div className="contenido"></div>

      <main className="contenidoPrincipal">
        <h1>ʙɪᴇɴᴠᴇɴɪᴅᴏ ᴀ ᴄᴏɴᴛʀᴀᴛᴀᴘʟᴜꜱ, ᴇɴ ᴇꜱᴛᴀ ᴘáɢɪɴᴀ ᴠᴀᴍᴏꜱ ᴀ ᴘʀᴇꜱᴇɴᴛᴀʀ ᴍáꜱ ɪɴꜰᴏʀᴍᴀᴄɪóɴ ᴀᴄᴇʀᴄᴀ ᴅᴇ ɴᴏꜱᴏᴛʀᴏꜱ :)</h1>
        <h4>ⲯ﹍︿﹍︿﹍ 𝙰𝚞𝚗𝚚𝚞𝚎 𝚎𝚜𝚝𝚊𝚖𝚘𝚜 𝚎𝚗 𝚎𝚝𝚊𝚙𝚊 𝚍𝚎 𝚍𝚎𝚜𝚊𝚛𝚛𝚘𝚕𝚕𝚘, 𝚙𝚕𝚊𝚗𝚎𝚊𝚖𝚘𝚜 𝚙𝚘𝚍𝚎𝚛 𝚍𝚊𝚛 𝚊 𝚌𝚘𝚗𝚘𝚌𝚎𝚛 𝚝𝚘𝚍𝚘 𝚝𝚒𝚙𝚘 𝚍𝚎 𝚎𝚖𝚙𝚕𝚎𝚘𝚜 𝚙𝚊𝚛𝚊 𝚌𝚊𝚍𝚊 𝚜𝚎𝚌𝚝𝚘𝚛 ﹍ⲯ﹍ⲯ﹍︿﹍☼</h4>
      </main>

      <main className="descripcionPrincipal">
        <h3>✅ ¿Quiénes somos? ✅</h3>
        <h5>Somos una plataforma innovadora dedicada a conectar talento con oportunidades.</h5>
      </main>

      <main className="descripcionPrincipal">
        <h3>🦾 ¿Cuál es nuestra misión y visión? 🦾</h3>
        <h5>Nuestra misión es Proporcionar una plataforma intuitiva y confiable que revolucione la forma en que 
            las empresas encuentran talento. Crear un ecosistema digital donde la búsqueda de 
            empleo sea ágil y efectiva, optimizando cada etapa del proceso de selección para 
            beneficio mutuo. </h5>

          <h5>Nuestra visión es Ser la plataforma líder en conectar talento con oportunidades, reconocida por 
            nuestra innovación tecnológica y compromiso con la excelencia. Aspiramos a crear 
            un mercado laboral más justo, eficiente y accesible para todos. </h5>
      </main>

      <main className="descripcionPrincipal">
        <h3>💸 ¿Quiénes nos patrocinan? 💸</h3>
        <h5>No buscamos patrocinadores, lo que buscamos es una posibilidad de código abierto, libre y 
          justo que permita encontrar empleo de manera eficiente y remunerada para todos.
        </h5>
      </main>
      <main className="descripcionPrincipal">
        <img src="src/assets/SENA.png" alt="Logo - SENA"/>
      </main>
    </div>
  );
}

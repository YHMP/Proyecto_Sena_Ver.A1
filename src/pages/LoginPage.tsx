import React, { useRef } from 'react';
import './LoginPage.css';
import FormularioLogin from '../components/FormularioLogin';
import FormularioSign from '../components/FormularioSign';

export default function LoginPage() {
  const loginRef = useRef<HTMLDivElement>(null);
  const signRef = useRef<HTMLDivElement>(null);

  const callLogin = () => {
    if (loginRef.current) {
      loginRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const callSign = () => {
    if (signRef.current) {
      signRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };
  
  
  
  
return (
    <div className='loginPageWrapper'>
      <div className='containerFondo'>
        <div className='contSign' ref={signRef}>
        <div className='containerForm'>
          <FormularioSign callLogin={callLogin} />
        </div>
        
        <div className='fondoImagen'>
          <div className='fondo fondoSign'></div>
        </div>
      </div>

      <div className='contLogin' ref={loginRef}>
        <div className='fondoImagen'>
          <div className='fondo fondoLogin'></div>
        </div>

        <div className='containerForm'>
          <FormularioLogin callSign={callSign} />
        </div>
      </div>
      </div>
    </div>
  );
}
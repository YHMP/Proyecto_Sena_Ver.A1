import React, { useState } from 'react';
import './FormularioLogin.css';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { IoPersonSharp } from "react-icons/io5";
import { MdOutlinePassword } from "react-icons/md";

const loginSchema = z.object({
  Nombre: z.string()
    .min(1, 'El campo nombre es requerido')
    .max(50, 'Nombre es muy largo'),
  Contraseña: z.string()
    .min(5, 'La contraseña es demasiado corta'),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface FormularioLoginProps {
  callSign: () => void;
}






export default function FormularioLogin({ callSign }: FormularioLoginProps) {
  const { register, formState: { errors }, handleSubmit, reset } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      const { error } = await signIn(data.Nombre, data.Contraseña);

      if (error) {
        toast({
          title: 'Error',
          description: 'Usuario o contraseña incorrectos.',
          variant: 'destructive',
        });
        setIsLoading(false);
        return;
      }

      toast({
        title: '¡Bienvenido!',
        description: 'Has iniciado sesión exitosamente.',
      });

      reset();
      navigate('/PaginaPrincipal');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Ocurrió un error inesperado. Intenta nuevamente.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

return (
    <div className='contForm contFormLogin'>
      <h2 className='h2Login'>Iniciar <span className='tittleLogin'>Sesión</span></h2>
      <form onSubmit={handleSubmit(onSubmit)} className='form' autoComplete='off'>
        
        <div className='contInput contInputLogin'>
          <IoPersonSharp className='icon'/>
          <input 
            type='text' 
            placeholder=" " 
            {...register('Nombre')} 
            disabled={isLoading}
          />
          <label className='formLabel'>Nombre o Email</label>
          <span className="formLine"></span>
          {errors.Nombre && <p>{errors.Nombre.message}</p>}
        </div>
       
        <div className='contInput contInputLogin'>
          <MdOutlinePassword className='icon' />
          <input 
            type='password' 
            placeholder=" " 
            {...register('Contraseña')} 
            disabled={isLoading}
          />
          <label className='formLabel'>Contraseña</label>
          <span className="formLine"></span>
          {errors.Contraseña && <p>{errors.Contraseña.message}</p>}
        </div>
        
        <button 
          type='submit' 
          className='button buttonLogin' 
          disabled={isLoading}
        >
          {isLoading ? 'Iniciando...' : 'Iniciar Sesión'}
        </button>
      </form>
    </div>
  );
}
import React, { useState } from 'react';
import './FormularioSign.css';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { IoPersonSharp } from "react-icons/io5";
import { IoIosMail } from "react-icons/io";
import { MdOutlinePassword } from "react-icons/md";
import { RiLockPasswordFill } from "react-icons/ri";

const signUpSchema = z.object({
  Nombre: z.string()
    .min(1, 'El campo nombre es requerido')
    .max(10, 'Nombre es muy largo'),
  Email: z.string()
    .min(1, 'El campo email es requerido')
    .email('El email es incorrecto'),
  Contraseña: z.string()
    .min(5, 'La contraseña es demasiado corta'),
  ConfirmarContraseña: z.string()
    .min(1, 'Confirma tu contraseña'),
  Terminos: z.boolean()
    .refine(val => val === true, 'Debes aceptar los términos'),
}).refine((data) => data.Contraseña === data.ConfirmarContraseña, {
  message: 'Las contraseñas no coinciden',
  path: ['ConfirmarContraseña'],
});

type SignUpFormData = z.infer<typeof signUpSchema>;

interface FormularioSignProps {
  callLogin: () => void;
}

export default function FormularioSign({ callLogin }: FormularioSignProps) {
  const { register, formState: { errors }, handleSubmit, reset } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });
  const { signUp } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);

    try {
      const { error } = await signUp(data.Nombre, data.Email, data.Contraseña);

      if (error) {
        if (error.message.includes('already registered')) {
          toast({
            title: 'Error',
            description: 'Este email ya está registrado. Intenta con otro.',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Error',
            description: error.message || 'Ocurrió un error al registrarte.',
            variant: 'destructive',
          });
        }
        setIsLoading(false);
        return;
      }

      toast({
        title: '¡Registro exitoso!',
        description: 'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.',
      });

      reset();
      callLogin();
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
    <div className='contForm'>
      <h2>Regis<span className='tittleSign'>trarse</span></h2>
      <form onSubmit={handleSubmit(onSubmit)} className='form' autoComplete='off'>
        
        <div className='contInput'>
          <IoPersonSharp className='icon'/>
          <input 
            type='text' 
            placeholder=" " 
            {...register('Nombre')} 
            disabled={isLoading}
          />
          <label className='formLabel'>Nombre</label>
          <span className="formLine"></span>
          {errors.Nombre && <p>{errors.Nombre.message}</p>}
        </div>
       
        <div className='contInput'>
          <IoIosMail className='icon' />
          <input 
            type='text' 
            placeholder=" " 
            {...register('Email')} 
            disabled={isLoading}
          />
          <label className='formLabel'>Email</label>
          <span className="formLine"></span>
          {errors.Email && <p>{errors.Email.message}</p>}
        </div>
      
        <div className='contInput'>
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
        
        <div className='contInput'>
          <RiLockPasswordFill className='icon' />
          <input 
            type='password' 
            placeholder=" " 
            {...register('ConfirmarContraseña')} 
            disabled={isLoading}
          />
          <label className='formLabel'>Confirmar contraseña</label>
          <span className="formLine"></span>
          {errors.ConfirmarContraseña && <p>{errors.ConfirmarContraseña.message}</p>}
        </div>
        
        <div className='contInput inputCheckbox'>
          <input 
            type='checkbox' 
            className='checkbox' 
            {...register('Terminos')}
            disabled={isLoading}
          />
          <label className='labelCheckbox'>
            Acepto todos los <p>Terminos y condiciones</p>
          </label>
          {errors.Terminos && <p>{errors.Terminos.message}</p>}
        </div>
        
        <button
          type='submit' 
          className='button' 
          disabled={isLoading}
        >
          {isLoading ? 'Registrando...' : 'Registrarse'}
        </button>
      </form>
    </div>
  );
}

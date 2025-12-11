/**
 * PRUEBAS UNITARIAS: JobCard
 * 
 * Este archivo contiene pruebas básicas para el componente JobCard,
 * que muestra las tarjetas de postulaciones de empleo en el feed principal.
 * 
 * COMPONENTE BAJO PRUEBA: src/components/JobCard.tsx
 * 
 * ESTRUCTURA DE PRUEBAS:
 * 1. Renderizado de información básica
 * 2. Interactividad (click y hover)
 * 3. Manejo de datos opcionales (salario)
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import JobCard from '../src/components/JobCard';

describe('JobCard - Renderizado Básico', () => {
  test('debe mostrar toda la información de la postulación correctamente', () => {
    const mockOnClick = jest.fn();
    const mockJob = {
      id: 'job-123',
      titulo: 'Desarrollador Frontend',
      empresa: 'Tech Innovations SA',
      ubicacion: 'Ciudad de México',
      tipo_empleo: 'Tiempo completo',
      salario: '$15,000 - $20,000 MXN',
    };

    render(<JobCard {...mockJob} onClick={mockOnClick} />);

    expect(screen.getByText('Desarrollador Frontend')).toBeInTheDocument();
    expect(screen.getByText('Tech Innovations SA')).toBeInTheDocument();
    expect(screen.getByText('Ciudad de México')).toBeInTheDocument();
    expect(screen.getByText('Tiempo completo')).toBeInTheDocument();
    expect(screen.getByText('$15,000 - $20,000 MXN')).toBeInTheDocument();
  });

  test('debe manejar correctamente títulos largos', () => {
    const mockOnClick = jest.fn();
    const longTitleJob = {
      id: 'job-456',
      titulo: 'Desarrollador Full Stack Senior con Experiencia en Microservicios y Arquitectura Cloud',
      empresa: 'Empresa de Software',
      ubicacion: 'Guadalajara',
      tipo_empleo: 'Remoto',
    };

    render(<JobCard {...longTitleJob} onClick={mockOnClick} />);

    const titleElement = screen.getByText(/Desarrollador Full Stack Senior/i);
    expect(titleElement).toBeInTheDocument();
  });

  test('debe renderizar los iconos correctamente', () => {
    const mockOnClick = jest.fn();
    const mockJob = {
      id: 'job-789',
      titulo: 'Backend Developer',
      empresa: 'StartupXYZ',
      ubicacion: 'Monterrey',
      tipo_empleo: 'Medio tiempo',
    };

    const { container } = render(<JobCard {...mockJob} onClick={mockOnClick} />);

    const icons = container.querySelectorAll('svg');
    expect(icons.length).toBeGreaterThanOrEqual(2);
  });
});

describe('JobCard - Interactividad Click', () => {
  test('debe ejecutar onClick cuando se hace click en la tarjeta', () => {
    const mockOnClick = jest.fn();
    const mockJob = {
      id: 'job-abc',
      titulo: 'UX Designer',
      empresa: 'Design Studio',
      ubicacion: 'Remoto',
      tipo_empleo: 'Freelance',
    };

    const { container } = render(<JobCard {...mockJob} onClick={mockOnClick} />);

    const card = container.querySelector('.job-card');
    expect(card).toBeInTheDocument();

    fireEvent.click(card!);

    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  test('debe tener cursor pointer', () => {
    const mockOnClick = jest.fn();
    const mockJob = {
      id: 'job-def',
      titulo: 'Product Manager',
      empresa: 'Tech Corp',
      ubicacion: 'Puebla',
      tipo_empleo: 'Tiempo completo',
    };

    const { container } = render(<JobCard {...mockJob} onClick={mockOnClick} />);

    const card = container.querySelector('.job-card');
    expect(card).toHaveStyle({ cursor: 'pointer' });
  });
});

describe('JobCard - Efectos Hover', () => {
  test('debe aplicar efecto de elevación al hacer hover', () => {
    const mockOnClick = jest.fn();
    const mockJob = {
      id: 'job-ghi',
      titulo: 'Data Analyst',
      empresa: 'Analytics Inc',
      ubicacion: 'Querétaro',
      tipo_empleo: 'Tiempo completo',
    };

    const { container } = render(<JobCard {...mockJob} onClick={mockOnClick} />);

    const card = container.querySelector('.job-card') as HTMLElement;

    fireEvent.mouseEnter(card);

    expect(card.style.transform).toBe('translateY(-4px)');
    expect(card.style.boxShadow).toBe('0 8px 20px rgba(0, 0, 0, 0.2)');
  });

  test('debe revertir el efecto al quitar el hover', () => {
    const mockOnClick = jest.fn();
    const mockJob = {
      id: 'job-jkl',
      titulo: 'DevOps Engineer',
      empresa: 'Cloud Systems',
      ubicacion: 'Tijuana',
      tipo_empleo: 'Remoto',
    };

    const { container } = render(<JobCard {...mockJob} onClick={mockOnClick} />);

    const card = container.querySelector('.job-card') as HTMLElement;

    fireEvent.mouseEnter(card);
    expect(card.style.transform).toBe('translateY(-4px)');

    fireEvent.mouseLeave(card);

    expect(card.style.transform).toBe('translateY(0)');
    expect(card.style.boxShadow).toBe('none');
  });

  test('debe mantener estilos consistentes después de múltiples hovers', () => {
    const mockOnClick = jest.fn();
    const mockJob = {
      id: 'job-mno',
      titulo: 'QA Tester',
      empresa: 'Quality First',
      ubicacion: 'León',
      tipo_empleo: 'Medio tiempo',
    };

    const { container } = render(<JobCard {...mockJob} onClick={mockOnClick} />);

    const card = container.querySelector('.job-card') as HTMLElement;

    for (let i = 0; i < 3; i++) {
      fireEvent.mouseEnter(card);
      expect(card.style.transform).toBe('translateY(-4px)');
      
      fireEvent.mouseLeave(card);
      expect(card.style.transform).toBe('translateY(0)');
    }
  });
});

describe('JobCard - Manejo de Datos Opcionales', () => {
  test('debe mostrar el salario cuando está definido', () => {
    const mockOnClick = jest.fn();
    const jobWithSalary = {
      id: 'job-pqr',
      titulo: 'Senior Developer',
      empresa: 'Big Tech',
      ubicacion: 'CDMX',
      tipo_empleo: 'Tiempo completo',
      salario: '$30,000 - $40,000 MXN',
    };

    render(<JobCard {...jobWithSalary} onClick={mockOnClick} />);

    expect(screen.getByText('$30,000 - $40,000 MXN')).toBeInTheDocument();
  });

  test('no debe mostrar undefined cuando salario no está definido', () => {
    const mockOnClick = jest.fn();
    const jobWithoutSalary = {
      id: 'job-stu',
      titulo: 'Junior Developer',
      empresa: 'Startup Nueva',
      ubicacion: 'Mérida',
      tipo_empleo: 'Tiempo completo',
    };

    render(<JobCard {...jobWithoutSalary} onClick={mockOnClick} />);

    expect(screen.queryByText('undefined')).not.toBeInTheDocument();
  });

  test('no debe romper el renderizado cuando faltan campos opcionales', () => {
    const mockOnClick = jest.fn();
    const minimalJob = {
      id: 'job-vwx',
      titulo: 'Practicante',
      empresa: 'Empresa de Práctica',
      ubicacion: 'Aguascalientes',
      tipo_empleo: 'Práctica profesional',
    };

    expect(() => {
      render(<JobCard {...minimalJob} onClick={mockOnClick} />);
    }).not.toThrow();

    expect(screen.getByText('Practicante')).toBeInTheDocument();
  });
});

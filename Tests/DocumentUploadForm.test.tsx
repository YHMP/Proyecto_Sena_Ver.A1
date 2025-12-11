/**
 * PRUEBAS UNITARIAS: DocumentUploadForm
 * 
 * Este archivo contiene pruebas básicas para el componente DocumentUploadForm,
 * que permite subir documentos (CV y carta de presentación) con validaciones.
 * 
 * COMPONENTE BAJO PRUEBA: src/components/DocumentUploadForm.tsx
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DocumentUploadForm } from '../src/components/DocumentUploadForm';

// Mock del hook de toast
jest.mock('../src/hooks/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

describe('DocumentUploadForm - Renderizado', () => {
  test('debe renderizar el título del formulario', () => {
    render(<DocumentUploadForm />);
    
    expect(screen.getByText('Formulario de Reclutamiento')).toBeInTheDocument();
  });

  test('debe renderizar el botón de envío', () => {
    render(<DocumentUploadForm />);
    
    expect(screen.getByRole('button', { name: /Enviar Documentos/i })).toBeInTheDocument();
  });

  test('debe renderizar los campos de texto', () => {
    render(<DocumentUploadForm />);
    
    expect(screen.getByText('Nombre del Candidato')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText(/Posición a la que Aplica/i)).toBeInTheDocument();
  });

  test('debe renderizar las áreas de subida de archivos', () => {
    render(<DocumentUploadForm />);
    
    expect(screen.getByText(/CV \/ Currículum/i)).toBeInTheDocument();
    expect(screen.getByText(/Carta de Presentación/i)).toBeInTheDocument();
  });

  test('debe mostrar instrucciones de subida', () => {
    render(<DocumentUploadForm />);
    
    const uploadInstructions = screen.getAllByText(/Click para subir/i);
    expect(uploadInstructions.length).toBeGreaterThanOrEqual(1);
  });

  test('debe mostrar límites de tamaño', () => {
    render(<DocumentUploadForm />);
    
    const sizeInstructions = screen.getAllByText(/5MB/i);
    expect(sizeInstructions.length).toBeGreaterThanOrEqual(1);
  });

  test('debe renderizar el campo de notas adicionales', () => {
    render(<DocumentUploadForm />);
    
    expect(screen.getByText(/Notas Adicionales/i)).toBeInTheDocument();
  });

  test('debe indicar que CV es obligatorio', () => {
    render(<DocumentUploadForm />);
    
    expect(screen.getByText(/Archivo obligatorio/i)).toBeInTheDocument();
  });

  test('debe indicar que carta de presentación es opcional', () => {
    render(<DocumentUploadForm />);
    
    expect(screen.getByText(/Archivo opcional/i)).toBeInTheDocument();
  });
});

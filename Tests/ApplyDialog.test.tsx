/**
 * PRUEBAS UNITARIAS: ApplyDialog
 * 
 * Este archivo contiene pruebas básicas para el componente ApplyDialog,
 * que permite al usuario adjuntar documentos y aplicar a una postulación.
 * 
 * COMPONENTE BAJO PRUEBA: src/components/ApplyDialog.tsx
 * 
 * ESTRUCTURA DE PRUEBAS:
 * 1. Renderizado básico del componente
 * 2. Selección de documentos
 * 3. Envío de aplicación con documentos seleccionados
 * 
 * MOCKS:
 * - supabase: mock del cliente de base de datos
 * - toast: mock de notificaciones
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ApplyDialog from '../src/components/ApplyDialog';
import { supabase } from '../src/integrations/supabase/client';
import { toast } from '../src/hooks/use-toast';

// Mock del cliente Supabase para simular respuestas de BD
jest.mock('../src/integrations/supabase/client', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
      insert: jest.fn(() => Promise.resolve({ data: null, error: null })),
    })),
  },
}));

// Mock del hook de toast para simular notificaciones
jest.mock('../src/hooks/use-toast', () => ({
  toast: jest.fn(),
}));

/**
 * PRUEBA 1: Renderizado del componente
 * 
 * Verifica que el componente se renderiza correctamente con:
 * - Título de la postulación
 * - Botones de acción (Volver, Enviar Aplicación)
 * - Campos de formulario
 */
describe('ApplyDialog - Renderizado', () => {
  test('debe renderizar el componente con título y botones', () => {
    // Props mínimas requeridas para renderizar el componente
    const mockJob = {
      id: '123',
      titulo: 'Desarrollador Frontend',
      empresa: 'Tech Company',
    };

    render(
      <ApplyDialog
        job={mockJob}
        userId="user-123"
        onClose={() => {}}
        onBack={() => {}}
      />
    );

    // Verificar que el título de la postulación esté presente
    expect(screen.getByText(/Aplicar a Desarrollador Frontend/i)).toBeInTheDocument();
    
    // Verificar que los botones de acción estén presentes
    expect(screen.getByText('Volver')).toBeInTheDocument();
    expect(screen.getByText('Enviar Aplicación')).toBeInTheDocument();
  });
});

/**
 * PRUEBA 2: Selección de documentos
 * 
 * Verifica que el usuario puede seleccionar documentos de la lista:
 * - Mock de documentos devueltos por Supabase
 * - Simulación de click en un documento
 * - Verificación de selección visual (icono de check)
 */
describe('ApplyDialog - Selección de documentos', () => {
  test('debe permitir seleccionar documentos al hacer click', async () => {
    // Mock de documentos simulados que devuelve Supabase
    const mockDocuments = [
      { id: 'doc-1', file_name: 'CV.pdf', file_type: 'application/pdf' },
      { id: 'doc-2', file_name: 'Carta.docx', file_type: 'application/docx' },
    ];

    // Configurar mock para devolver documentos
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ data: mockDocuments, error: null })),
      })),
    });

    const mockJob = {
      id: '123',
      titulo: 'Desarrollador Backend',
      empresa: 'Startup Inc',
    };

    render(
      <ApplyDialog
        job={mockJob}
        userId="user-456"
        onClose={() => {}}
        onBack={() => {}}
      />
    );

    // Esperar a que los documentos se carguen y rendericen
    await waitFor(() => {
      expect(screen.getByText('CV.pdf')).toBeInTheDocument();
    });

    // Simular click en el documento para seleccionarlo
    const documentCard = screen.getByText('CV.pdf').closest('div');
    fireEvent.click(documentCard!);

    // Verificar que el documento ahora muestra el icono de selección
    await waitFor(() => {
      expect(documentCard).toHaveStyle({ border: '2px solid rgba(241, 159, 50, 1)' });
    });
  });
});

/**
 * PRUEBA 3: Envío de aplicación
 * 
 * Verifica que al enviar la aplicación:
 * - Se llama a Supabase para insertar en tabla 'aplicaciones'
 * - Se muestra un toast de éxito
 * - Se cierra el modal
 */
describe('ApplyDialog - Envío de aplicación', () => {
  test('debe enviar la aplicación con documentos seleccionados', async () => {
    // Mock de documentos
    const mockDocuments = [
      { id: 'doc-1', file_name: 'Resume.pdf', file_type: 'application/pdf' },
    ];

    // Variable para capturar si onClose fue llamado
    let closeCalled = false;

    // Configurar mocks
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ data: mockDocuments, error: null })),
      })),
      insert: jest.fn(() => Promise.resolve({ data: null, error: null })),
    });

    const mockJob = {
      id: '789',
      titulo: 'Data Scientist',
      empresa: 'AI Corp',
    };

    render(
      <ApplyDialog
        job={mockJob}
        userId="user-789"
        onClose={() => { closeCalled = true; }}
        onBack={() => {}}
      />
    );

    // Esperar a que los documentos se carguen
    await waitFor(() => {
      expect(screen.getByText('Resume.pdf')).toBeInTheDocument();
    });

    // Seleccionar documento
    const documentCard = screen.getByText('Resume.pdf').closest('div');
    fireEvent.click(documentCard!);

    // Click en botón de enviar aplicación
    const submitButton = screen.getByText('Enviar Aplicación');
    fireEvent.click(submitButton);

    // Verificar que se insertó en la base de datos
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('aplicaciones');
    });

    // Verificar que se mostró toast de éxito
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Éxito',
        description: '¡Aplicación enviada correctamente!',
      })
    );

    // Verificar que se cerró el modal
    expect(closeCalled).toBe(true);
  });
});

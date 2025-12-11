/**
 * PRUEBAS UNITARIAS: ApplyDialog
 * 
 * Este archivo contiene pruebas básicas para el componente ApplyDialog,
 * que permite al usuario adjuntar documentos y aplicar a una postulación.
 * 
 * COMPONENTE BAJO PRUEBA: src/components/ApplyDialog.tsx
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ApplyDialog from '../src/components/ApplyDialog';

// Mock del cliente Supabase
const mockSupabaseFrom = jest.fn();
jest.mock('../src/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => mockSupabaseFrom(table),
  },
}));

// Mock del hook de toast
const mockToast = jest.fn();
jest.mock('../src/hooks/use-toast', () => ({
  toast: mockToast,
}));

describe('ApplyDialog - Renderizado', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
      insert: jest.fn(() => Promise.resolve({ data: null, error: null })),
    });
  });

  test('debe renderizar el componente con título y botones', () => {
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

    expect(screen.getByText(/Aplicar a Desarrollador Frontend/i)).toBeInTheDocument();
    expect(screen.getByText('Volver')).toBeInTheDocument();
    expect(screen.getByText('Enviar Aplicación')).toBeInTheDocument();
  });

  test('debe mostrar el nombre de la empresa', () => {
    const mockJob = {
      id: '123',
      titulo: 'Desarrollador',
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

    expect(screen.getByText('Tech Company')).toBeInTheDocument();
  });

  test('debe mostrar la etiqueta de selección de documentos', () => {
    const mockJob = {
      id: '123',
      titulo: 'Desarrollador',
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

    expect(screen.getByText(/Selecciona tus documentos/i)).toBeInTheDocument();
  });

  test('debe mostrar el campo de mensaje adicional', () => {
    const mockJob = {
      id: '123',
      titulo: 'Desarrollador',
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

    expect(screen.getByText(/Mensaje adicional/i)).toBeInTheDocument();
  });
});

describe('ApplyDialog - Carga de documentos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('debe mostrar mensaje de carga inicialmente', () => {
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => new Promise(() => {})), // Promise que nunca resuelve
        })),
      })),
    });

    const mockJob = {
      id: '123',
      titulo: 'Desarrollador',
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

    expect(screen.getByText('Cargando documentos...')).toBeInTheDocument();
  });

  test('debe mostrar documentos cargados', async () => {
    const mockDocuments = [
      { id: 'doc-1', file_name: 'CV.pdf', file_type: 'application/pdf' },
    ];

    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => Promise.resolve({ data: mockDocuments, error: null })),
        })),
      })),
    });

    const mockJob = {
      id: '123',
      titulo: 'Desarrollador',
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

    await waitFor(() => {
      expect(screen.getByText('CV.pdf')).toBeInTheDocument();
    });
  });

  test('debe mostrar mensaje cuando no hay documentos', async () => {
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
    });

    const mockJob = {
      id: '123',
      titulo: 'Desarrollador',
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

    await waitFor(() => {
      expect(screen.getByText(/No tienes documentos/i)).toBeInTheDocument();
    });
  });
});

describe('ApplyDialog - Interacciones', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('debe llamar onBack al hacer click en Volver', async () => {
    const mockOnBack = jest.fn();
    
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
    });

    const mockJob = {
      id: '123',
      titulo: 'Desarrollador',
      empresa: 'Tech Company',
    };

    render(
      <ApplyDialog
        job={mockJob}
        userId="user-123"
        onClose={() => {}}
        onBack={mockOnBack}
      />
    );

    await waitFor(() => {
      expect(screen.queryByText('Cargando documentos...')).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Volver'));

    expect(mockOnBack).toHaveBeenCalled();
  });

  test('el botón enviar debe estar deshabilitado si no hay documentos seleccionados', async () => {
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          order: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
    });

    const mockJob = {
      id: '123',
      titulo: 'Desarrollador',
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

    await waitFor(() => {
      expect(screen.queryByText('Cargando documentos...')).not.toBeInTheDocument();
    });

    const submitButton = screen.getByText('Enviar Aplicación');
    expect(submitButton).toBeDisabled();
  });
});

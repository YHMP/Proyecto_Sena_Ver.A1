/**
 * PRUEBAS UNITARIAS: ProfileDropdown
 * 
 * Este archivo contiene pruebas para el componente ProfileDropdown,
 * que muestra el menú desplegable del perfil de usuario en el header.
 * 
 * COMPONENTE BAJO PRUEBA: src/components/ProfileDropdown.tsx
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProfileDropdown from '../src/components/ProfileDropdown';

// Mock de useAuth
const mockSignOut = jest.fn(() => Promise.resolve({ error: null }));
jest.mock('../src/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'user-123', email: 'test@ejemplo.com' },
    signOut: mockSignOut,
  }),
}));

// Mock de react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

// Mock de toast - debe usar jest.fn() directamente ya que jest.mock se hoistea
jest.mock('../src/hooks/use-toast', () => ({
  toast: jest.fn(),
}));

// Obtener referencia al mock después de la definición
const { toast: mockToast } = jest.requireMock('../src/hooks/use-toast');

// Mock de Supabase - usuario no admin por defecto
const mockSupabaseFrom = jest.fn();
jest.mock('../src/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => mockSupabaseFrom(table),
  },
}));

// Mock de la imagen de perfil
jest.mock('../src/assets/perfil.png', () => 'test-image.png');

describe('ProfileDropdown - Renderizado', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Configurar mock para que no sea admin
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: { message: 'Not found' } })),
          })),
        })),
      })),
    });
  });

  test('debe renderizar el botón de perfil', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      const profileButton = screen.getByRole('button', { name: /menú de perfil/i });
      expect(profileButton).toBeInTheDocument();
    });
  });

  test('debe renderizar la imagen de perfil', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      const profileImage = screen.getByAltText('Perfil');
      expect(profileImage).toBeInTheDocument();
    });
  });

  test('el menú debe estar cerrado inicialmente', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.queryByText('Mis Documentos')).not.toBeInTheDocument();
      expect(screen.queryByText('Cerrar Sesión')).not.toBeInTheDocument();
    });
  });
});

describe('ProfileDropdown - Apertura y Cierre', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: { message: 'Not found' } })),
          })),
        })),
      })),
    });
  });

  test('debe abrir el menú al hacer click en el botón de perfil', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    const profileButton = screen.getByRole('button', { name: /menú de perfil/i });
    fireEvent.click(profileButton);

    expect(screen.getByText('Mis Documentos')).toBeInTheDocument();
    expect(screen.getByText('Cerrar Sesión')).toBeInTheDocument();
  });

  test('debe cerrar el menú al hacer click nuevamente en el botón', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    const profileButton = screen.getByRole('button', { name: /menú de perfil/i });
    
    fireEvent.click(profileButton);
    expect(screen.getByText('Mis Documentos')).toBeInTheDocument();

    fireEvent.click(profileButton);
    expect(screen.queryByText('Mis Documentos')).not.toBeInTheDocument();
  });

  test('debe cerrar el menú al hacer click fuera del componente', async () => {
    render(
      <div>
        <ProfileDropdown />
        <button data-testid="outside-button">Botón Externo</button>
      </div>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    const profileButton = screen.getByRole('button', { name: /menú de perfil/i });
    fireEvent.click(profileButton);
    expect(screen.getByText('Mis Documentos')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByTestId('outside-button'));

    expect(screen.queryByText('Mis Documentos')).not.toBeInTheDocument();
  });
});

describe('ProfileDropdown - Navegación', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: { message: 'Not found' } })),
          })),
        })),
      })),
    });
  });

  test('debe navegar a /MisDocumentos al hacer click en "Mis Documentos"', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /menú de perfil/i }));
    fireEvent.click(screen.getByText('Mis Documentos'));

    expect(mockNavigate).toHaveBeenCalledWith('/MisDocumentos');
  });
});

describe('ProfileDropdown - Cierre de Sesión', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: { message: 'Not found' } })),
          })),
        })),
      })),
    });
  });

  test('debe llamar a signOut al hacer click en "Cerrar Sesión"', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /menú de perfil/i }));
    fireEvent.click(screen.getByText('Cerrar Sesión'));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled();
    });
  });

  test('debe mostrar toast de éxito al cerrar sesión', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /menú de perfil/i }));
    fireEvent.click(screen.getByText('Cerrar Sesión'));

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Sesión cerrada',
        })
      );
    });
  });

  test('debe navegar a /login después de cerrar sesión', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /menú de perfil/i }));
    fireEvent.click(screen.getByText('Cerrar Sesión'));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });
});

describe('ProfileDropdown - Visibilidad por Rol', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSupabaseFrom.mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: null, error: { message: 'Not found' } })),
          })),
        })),
      })),
    });
  });

  test('usuario común NO debe ver "Mis Aplicaciones"', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /menú de perfil/i }));

    expect(screen.queryByText('Mis Aplicaciones')).not.toBeInTheDocument();
    expect(screen.getByText('Mis Documentos')).toBeInTheDocument();
  });

  test('"Cerrar Sesión" debe ser visible para todos los usuarios', async () => {
    render(<ProfileDropdown />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /menú de perfil/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /menú de perfil/i }));

    expect(screen.getByText('Cerrar Sesión')).toBeInTheDocument();
  });
});

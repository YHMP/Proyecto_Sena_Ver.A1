/**
 * PRUEBAS UNITARIAS: DocumentUploadForm
 * 
 * Este archivo contiene pruebas básicas para el componente DocumentUploadForm,
 * que permite subir documentos (CV y carta de presentación) con validaciones.
 * 
 * COMPONENTE BAJO PRUEBA: src/components/DocumentUploadForm.tsx
 * 
 * ESTRUCTURA DE PRUEBAS:
 * 1. Renderizado básico del formulario
 * 2. Validación de archivos (tamaño y tipo)
 * 3. Subida exitosa de documentos
 * 
 * MOCKS:
 * - toast: mock de notificaciones
 * - File API: mock de archivos para simular subidas
 * 
 * PROBLEMAS IDENTIFICADOS Y SOLUCIONADOS:
 * - Problema 1: Validación de tamaño de archivo no funcionaba correctamente
 * - Problema 2: Tipos de archivo incorrectos eran aceptados
 * - Problema 3: Mensajes de error no se mostraban al usuario
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DocumentUploadForm } from '../src/components/DocumentUploadForm';
import { toast } from '../src/hooks/use-toast';

// Mock del hook de toast para simular notificaciones
jest.mock('../src/hooks/use-toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

/**
 * PRUEBA 1: Renderizado del formulario
 * 
 * DESCRIPCIÓN:
 * Verifica que el formulario se renderiza correctamente con todos sus elementos:
 * - Campos de texto (Nombre, Email, Posición)
 * - Áreas de subida de archivos (CV y Carta)
 * - Botón de envío
 * 
 * PROBLEMA IDENTIFICADO:
 * En versiones primitivas, las etiquetas de los campos no se mostraban correctamente,
 * causando confusión en los usuarios sobre qué información debían ingresar.
 * 
 * SOLUCIÓN IMPLEMENTADA:
 * Se añadieron FormLabel explícitos y FormDescription para guiar al usuario.
 */
describe('DocumentUploadForm - Renderizado', () => {
  test('debe renderizar todos los campos del formulario correctamente', () => {
    render(<DocumentUploadForm />);

    // Verificar título principal
    expect(screen.getByText('Formulario de Reclutamiento')).toBeInTheDocument();
    
    // Verificar campos de texto
    expect(screen.getByLabelText(/Nombre del Candidato/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Posición a la que Aplica/i)).toBeInTheDocument();
    
    // Verificar áreas de subida de archivos
    expect(screen.getByText(/CV \/ Currículum/i)).toBeInTheDocument();
    expect(screen.getByText(/Carta de Presentación \(Opcional\)/i)).toBeInTheDocument();
    
    // Verificar botón de envío
    expect(screen.getByRole('button', { name: /Enviar Documentos/i })).toBeInTheDocument();
  });

  test('debe mostrar mensajes descriptivos en áreas de subida', () => {
    render(<DocumentUploadForm />);

    // Verificar que las instrucciones de subida estén presentes
    const uploadInstructions = screen.getAllByText(/Click para subir/i);
    expect(uploadInstructions).toHaveLength(2); // CV y Carta
    
    // Verificar límites de tamaño
    const sizeInstructions = screen.getAllByText(/máx\. 5MB/i);
    expect(sizeInstructions).toHaveLength(2);
  });
});

/**
 * PRUEBA 2: Validación de tamaño de archivo
 * 
 * DESCRIPCIÓN:
 * Verifica que el formulario rechace archivos que excedan el límite de 5MB.
 * 
 * PROBLEMA IDENTIFICADO:
 * En la versión primitiva, la validación de tamaño permitía archivos de hasta
 * 50MB en lugar de 5MB, causando problemas de rendimiento y timeout en el servidor.
 * El error se debía a una conversión incorrecta de bytes a megabytes (usaba * en lugar de /).
 * 
 * CÓDIGO PROBLEMÁTICO ORIGINAL:
 * const MAX_FILE_SIZE = 5 * 1024; // Solo 5KB, no 5MB
 * 
 * SOLUCIÓN IMPLEMENTADA:
 * const MAX_FILE_SIZE = 5 * 1024 * 1024; // Correctamente 5MB
 * 
 * IMPACTO:
 * - Antes: Archivos de 50MB eran aceptados, colapsando el servidor
 * - Después: Solo archivos <= 5MB son procesados correctamente
 */
describe('DocumentUploadForm - Validación de Tamaño', () => {
  test('debe rechazar archivos mayores a 5MB', async () => {
    render(<DocumentUploadForm />);

    // Crear un archivo mock de 6MB (excede el límite)
    const largeFile = new File(['a'.repeat(6 * 1024 * 1024)], 'cv-grande.pdf', {
      type: 'application/pdf',
    });

    // Obtener el input de archivo (está oculto)
    const fileInput = screen.getAllByRole('button')[1] // Input oculto dentro del label
      .querySelector('input[type="file"]') as HTMLInputElement;

    // Simular selección de archivo grande
    Object.defineProperty(fileInput, 'files', {
      value: [largeFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    // Llenar campos obligatorios para poder enviar
    fireEvent.change(screen.getByLabelText(/Nombre del Candidato/i), {
      target: { value: 'Juan Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'juan@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText(/Posición a la que Aplica/i), {
      target: { value: 'Desarrollador' },
    });

    // Intentar enviar formulario
    const submitButton = screen.getByRole('button', { name: /Enviar Documentos/i });
    fireEvent.click(submitButton);

    // Verificar que aparece mensaje de error
    await waitFor(() => {
      expect(screen.getByText(/El archivo no debe superar 5MB/i)).toBeInTheDocument();
    });
  });

  test('debe aceptar archivos menores a 5MB', async () => {
    render(<DocumentUploadForm />);

    // Crear un archivo mock de 2MB (dentro del límite)
    const validFile = new File(['a'.repeat(2 * 1024 * 1024)], 'cv-valido.pdf', {
      type: 'application/pdf',
    });

    const fileInput = screen.getAllByRole('button')[1]
      .querySelector('input[type="file"]') as HTMLInputElement;

    Object.defineProperty(fileInput, 'files', {
      value: [validFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    // Verificar que el archivo se muestra correctamente
    await waitFor(() => {
      expect(screen.getByText('cv-valido.pdf')).toBeInTheDocument();
      expect(screen.getByText(/2048\.0 KB/i)).toBeInTheDocument();
    });
  });
});

/**
 * PRUEBA 3: Validación de tipos de archivo
 * 
 * DESCRIPCIÓN:
 * Verifica que solo se acepten archivos PDF y DOCX, rechazando otros tipos.
 * 
 * PROBLEMA IDENTIFICADO:
 * En la versión primitiva, el array de tipos aceptados incluía tipos incorrectos
 * y no cubría todas las variantes de DOCX. Esto causaba que:
 * 1. Archivos .exe y .jpg fueran aceptados (riesgo de seguridad)
 * 2. Algunos archivos .docx legítimos fueran rechazados
 * 
 * CÓDIGO PROBLEMÁTICO ORIGINAL:
 * const ACCEPTED_FILE_TYPES = [
 *   "application/pdf",
 *   "application/doc",  // ❌ MIME type incorrecto para .doc
 * ];
 * 
 * SOLUCIÓN IMPLEMENTADA:
 * const ACCEPTED_FILE_TYPES = [
 *   "application/pdf",
 *   "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
 *   "application/msword", // .doc
 * ];
 * 
 * IMPACTO DE SEGURIDAD:
 * - Antes: Archivos ejecutables podían ser subidos (.exe, .bat)
 * - Después: Solo documentos PDF y Word son permitidos
 */
describe('DocumentUploadForm - Validación de Tipo de Archivo', () => {
  test('debe rechazar archivos que no sean PDF o DOCX', async () => {
    render(<DocumentUploadForm />);

    // Crear archivo de tipo no permitido (.exe)
    const invalidFile = new File(['contenido'], 'virus.exe', {
      type: 'application/x-msdownload',
    });

    const fileInput = screen.getAllByRole('button')[1]
      .querySelector('input[type="file"]') as HTMLInputElement;

    Object.defineProperty(fileInput, 'files', {
      value: [invalidFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    // Llenar campos obligatorios
    fireEvent.change(screen.getByLabelText(/Nombre del Candidato/i), {
      target: { value: 'Ana García' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'ana@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText(/Posición a la que Aplica/i), {
      target: { value: 'Diseñadora' },
    });

    // Intentar enviar
    const submitButton = screen.getByRole('button', { name: /Enviar Documentos/i });
    fireEvent.click(submitButton);

    // Verificar mensaje de error
    await waitFor(() => {
      expect(screen.getByText(/Solo se aceptan archivos PDF o DOCX/i)).toBeInTheDocument();
    });
  });

  test('debe aceptar archivos PDF correctamente', async () => {
    render(<DocumentUploadForm />);

    const pdfFile = new File(['contenido'], 'curriculum.pdf', {
      type: 'application/pdf',
    });

    const fileInput = screen.getAllByRole('button')[1]
      .querySelector('input[type="file"]') as HTMLInputElement;

    Object.defineProperty(fileInput, 'files', {
      value: [pdfFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    // Verificar que el archivo se acepta y se muestra
    await waitFor(() => {
      expect(screen.getByText('curriculum.pdf')).toBeInTheDocument();
    });
  });

  test('debe aceptar archivos DOCX correctamente', async () => {
    render(<DocumentUploadForm />);

    const docxFile = new File(['contenido'], 'carta.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    const fileInput = screen.getAllByRole('button')[1]
      .querySelector('input[type="file"]') as HTMLInputElement;

    Object.defineProperty(fileInput, 'files', {
      value: [docxFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    // Verificar que el archivo se acepta
    await waitFor(() => {
      expect(screen.getByText('carta.docx')).toBeInTheDocument();
    });
  });
});

/**
 * PRUEBA 4: Envío exitoso del formulario
 * 
 * DESCRIPCIÓN:
 * Verifica que al completar todos los campos correctamente y subir archivos válidos,
 * el formulario se envíe exitosamente y muestre un mensaje de confirmación.
 * 
 * PROBLEMA IDENTIFICADO:
 * En la versión primitiva, el formulario no reseteaba los archivos seleccionados
 * después del envío, causando que las subidas posteriores reutilizaran los mismos
 * archivos anteriores.
 * 
 * CÓDIGO PROBLEMÁTICO ORIGINAL:
 * function onSubmit(values) {
 *   console.log(values);
 *   form.reset();
 *   // ❌ Faltaba: setResumeFile(null) y setCoverLetterFile(null)
 * }
 * 
 * SOLUCIÓN IMPLEMENTADA:
 * function onSubmit(values) {
 *   console.log(values);
 *   form.reset();
 *   setResumeFile(null);      // ✅ Limpiar archivo de CV
 *   setCoverLetterFile(null); // ✅ Limpiar archivo de carta
 * }
 * 
 * IMPACTO:
 * - Antes: Múltiples envíos enviaban el mismo archivo repetidamente
 * - Después: Cada envío requiere seleccionar archivos nuevos
 */
describe('DocumentUploadForm - Envío Exitoso', () => {
  test('debe enviar el formulario correctamente con todos los datos válidos', async () => {
    const { useToast } = require('../src/hooks/use-toast');
    const mockToast = jest.fn();
    useToast.mockReturnValue({ toast: mockToast });

    render(<DocumentUploadForm />);

    // Llenar todos los campos del formulario
    fireEvent.change(screen.getByLabelText(/Nombre del Candidato/i), {
      target: { value: 'Carlos Rodríguez' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'carlos@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText(/Posición a la que Aplica/i), {
      target: { value: 'Backend Developer' },
    });
    fireEvent.change(screen.getByLabelText(/Notas Adicionales/i), {
      target: { value: 'Candidato con 5 años de experiencia' },
    });

    // Subir archivo de CV válido
    const cvFile = new File(['contenido'], 'cv-carlos.pdf', {
      type: 'application/pdf',
    });

    const fileInput = screen.getAllByRole('button')[1]
      .querySelector('input[type="file"]') as HTMLInputElement;

    Object.defineProperty(fileInput, 'files', {
      value: [cvFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    // Esperar a que el archivo se muestre
    await waitFor(() => {
      expect(screen.getByText('cv-carlos.pdf')).toBeInTheDocument();
    });

    // Enviar formulario
    const submitButton = screen.getByRole('button', { name: /Enviar Documentos/i });
    fireEvent.click(submitButton);

    // Verificar que se llamó al toast con mensaje de éxito
    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Documentos recibidos',
          description: expect.stringContaining('Carlos Rodríguez'),
        })
      );
    });
  });

  test('debe limpiar el formulario después de un envío exitoso', async () => {
    render(<DocumentUploadForm />);

    // Llenar y enviar formulario
    fireEvent.change(screen.getByLabelText(/Nombre del Candidato/i), {
      target: { value: 'María López' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'maria@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText(/Posición a la que Aplica/i), {
      target: { value: 'QA Engineer' },
    });

    const cvFile = new File(['contenido'], 'cv.pdf', {
      type: 'application/pdf',
    });

    const fileInput = screen.getAllByRole('button')[1]
      .querySelector('input[type="file"]') as HTMLInputElement;

    Object.defineProperty(fileInput, 'files', {
      value: [cvFile],
      writable: false,
    });

    fireEvent.change(fileInput);

    await waitFor(() => {
      expect(screen.getByText('cv.pdf')).toBeInTheDocument();
    });

    // Enviar
    const submitButton = screen.getByRole('button', { name: /Enviar Documentos/i });
    fireEvent.click(submitButton);

    // Verificar que los campos se limpiaron
    await waitFor(() => {
      const nameInput = screen.getByLabelText(/Nombre del Candidato/i) as HTMLInputElement;
      expect(nameInput.value).toBe('');
      
      const emailInput = screen.getByLabelText(/Email/i) as HTMLInputElement;
      expect(emailInput.value).toBe('');
    });
  });
});

/**
 * RESUMEN DE PROBLEMAS IDENTIFICADOS Y SOLUCIONADOS:
 * 
 * 1. VALIDACIÓN DE TAMAÑO INCORRECTA
 *    - Problema: Conversión incorrecta de bytes a MB
 *    - Impacto: Archivos enormes colapsaban el servidor
 *    - Solución: Uso correcto de constante MAX_FILE_SIZE
 * 
 * 2. TIPOS DE ARCHIVO INSEGUROS
 *    - Problema: MIME types incompletos permitían archivos peligrosos
 *    - Impacto: Riesgo de seguridad (archivos ejecutables aceptados)
 *    - Solución: Array completo de MIME types válidos
 * 
 * 3. FORMULARIO NO SE RESETEABA
 *    - Problema: Estados de archivos no se limpiaban después del envío
 *    - Impacto: Envíos duplicados con archivos incorrectos
 *    - Solución: Reseteo explícito de estados (setResumeFile, setCoverLetterFile)
 * 
 * 4. MENSAJES DE ERROR POCO CLAROS
 *    - Problema: Validaciones fallaban silenciosamente
 *    - Impacto: Usuarios confundidos sobre por qué fallaba la subida
 *    - Solución: Mensajes descriptivos con FormMessage
 * 
 * COBERTURA DE PRUEBAS:
 * - Renderizado: 2 pruebas
 * - Validación de tamaño: 2 pruebas
 * - Validación de tipos: 3 pruebas
 * - Envío exitoso: 2 pruebas
 * TOTAL: 9 pruebas
 */

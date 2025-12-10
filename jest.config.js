/**
 * CONFIGURACIÓN DE JEST
 * 
 * Este archivo configura Jest para pruebas en un entorno React + TypeScript
 * 
 * - testEnvironment: jsdom simula el navegador para pruebas de componentes React
 * - setupFilesAfterEnv: ejecuta configuración adicional antes de cada prueba
 * - moduleNameMapper: mapea alias de importación (@/) a rutas reales
 * - transform: usa babel-jest para transpilar archivos .tsx/.ts/.jsx/.js
 */
export default {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  transform: {
    '^.+\\.(ts|tsx|js|jsx)$': 'babel-jest',
  },
  testMatch: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
};



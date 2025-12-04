/**
 * CONFIGURACIÓN DE BABEL PARA JEST
 * 
 * Babel transpila el código moderno de React/TypeScript a JavaScript compatible
 * para que Jest pueda ejecutar las pruebas correctamente.
 * 
 * - @babel/preset-env: transpila JavaScript moderno
 * - @babel/preset-react: transpila JSX
 * - @babel/preset-typescript: transpila TypeScript
 */
module.exports = {
  presets: [
    '@babel/preset-env',
    ['@babel/preset-react', { runtime: 'automatic' }],
    '@babel/preset-typescript',
  ],
};

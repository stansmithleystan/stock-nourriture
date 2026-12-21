import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En ligne, l'appli est servie par GitHub Pages sous /stock-nourriture/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/stock-nourriture/' : '/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 700 }, // Firebase est chargé à part, seulement pour les rappels
}));

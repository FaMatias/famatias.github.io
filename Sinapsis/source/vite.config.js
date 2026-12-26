import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  // Rutas relativas: el build anda en cualquier subcarpeta (GitHub Pages incluido).
  base: './',
});

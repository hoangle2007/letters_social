import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base './' works seamlessly on localhost, preview, and GitHub Pages (/letters_social/)
export default defineConfig({
  base: './',
  plugins: [react()],
});

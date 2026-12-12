import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  envPrefix: ["VITE_", "BRIDAL_DREAM_"],
  plugins: [
    react(),
    tailwindcss(),
    basicSsl()
  ],
})

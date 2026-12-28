import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: ['index.html', 'detalle.html', 'auth.html', 'perfil.html', 'crear.html', 'favoritos.html']
    }
  }
})
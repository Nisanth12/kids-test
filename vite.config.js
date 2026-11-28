import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base must match your GitHub repo name: https://<user>.github.io/<repo>/
export default defineConfig({
  plugins: [react()],
  base: '/kids-test/',
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base plus hash routes: the same build works on GitHub Pages, a custom domain or a local folder.
export default defineConfig({ base: './', plugins: [react()] })

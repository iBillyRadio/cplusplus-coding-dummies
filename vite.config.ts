import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cppRunner } from './tools/cppRunner'

// shared memory (threads) for the C++ compiler in the page needs these two. vercel.json says the same for the website
const headers = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' }

// https://vite.dev/config/
export default defineConfig({
  // CPP_WEB=1: behave like the website, without the compiler of this computer
  plugins: [react(), tailwindcss(), ...(process.env.CPP_WEB ? [] : [cppRunner()])],
  server: { headers },
  preview: { headers },
})

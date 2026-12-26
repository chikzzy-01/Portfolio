import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Phones that are a few years old. Without this list the build uses syntax they cannot read.
const browsers = ['chrome87', 'edge88', 'firefox78', 'safari14', 'ios14']

export default defineConfig({
  plugins: [react()],
  build: { target: browsers, cssTarget: browsers },
})

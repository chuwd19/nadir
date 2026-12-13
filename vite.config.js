import { defineConfig } from 'vite'

export default defineConfig({
  // Allow static hosting under a repository subpath as well as at the domain root.
  base: './',
  build: {
    // One chunk for the offline player, including Three.js and the shaders. Keep it under 1 MB.
    chunkSizeWarningLimit: 1024,
  },
})

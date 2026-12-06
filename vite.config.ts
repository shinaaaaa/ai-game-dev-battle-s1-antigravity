import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/ai-game-dev-battle-s1-antigravity/',
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 6000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'rapier',
              test: /node_modules[\\/]@dimforge[\\/]rapier3d-compat/,
            },
            {
              name: 'three',
              test: /node_modules[\\/]three/,
            },
          ],
        },
      },
    },
  },
});

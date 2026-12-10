import { cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));

// Card faces and audio are referenced from JavaScript at runtime, so Vite
// cannot discover them. Copy the folders into the build output as-is.
function copyGameAssets() {
  return {
    name: 'copy-game-assets',
    apply: 'build',
    closeBundle() {
      const out = fromRoot('./www');
      for (const dir of ['img', 'audio']) {
        cpSync(fromRoot(`./src/${dir}`), `${out}/${dir}`, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  // Relative base keeps the production build portable: it works at a domain
  // root (Netlify/Vercel) and under a sub-path (GitHub Pages project sites).
  base: './',
  root: 'src',
  plugins: [copyGameAssets()],
  build: {
    outDir: '../www',
    emptyOutDir: true,
  },
  server: {
    open: true,
  },
});

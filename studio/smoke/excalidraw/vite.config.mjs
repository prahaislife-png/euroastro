import {defineConfig} from 'vite';

export default defineConfig({
  // The packages live in studio/node_modules, two folders up.
  server: {fs: {allow: ['../..']}},
});

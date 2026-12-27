// @ts-check
// Site do domínio raiz (canivetin.com.br): home e guias.
// Usa as dependências, os cálculos e os componentes do site de ferramentas, em ../src.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://canivetin.com.br',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
    // Lê o mesmo .env do site de ferramentas.
    envDir: fileURLToPath(new URL('..', import.meta.url)),
  },
});

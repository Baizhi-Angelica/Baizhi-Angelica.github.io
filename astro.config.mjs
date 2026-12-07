import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://blog.expn.tech',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory'
  }
});

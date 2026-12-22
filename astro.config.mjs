import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
    site: 'https://chrissutton.co.uk',
    vite: { plugins: [tailwindcss()] },
});

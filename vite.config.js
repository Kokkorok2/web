import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { ViteEjsPlugin } from 'vite-plugin-ejs';
import { courses, categories, site } from './src/data/courses.js';

export default defineConfig({
  base: './',
  plugins: [ViteEjsPlugin({ courses, categories, site })],
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        courses: resolve(import.meta.dirname, 'courses.html'),
        course: resolve(import.meta.dirname, 'course.html'),
        enrollment: resolve(import.meta.dirname, 'enrollment.html')
      }
    }
  }
});

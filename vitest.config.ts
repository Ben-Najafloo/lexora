// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./tests/setup.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            exclude: [
                'node_modules/',
                'tests/',
                '**/*.config.{js,ts}',
                '**/*.d.ts',
                'app/layout.tsx',
            ],
        },
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './'),
            '@/components': path.resolve(__dirname, './components'),
            '@/lib': path.resolve(__dirname, './lib'),
            '@/hooks': path.resolve(__dirname, './hooks'),
            '@/types': path.resolve(__dirname, './types'),
            '@/config': path.resolve(__dirname, './config'),
            '@/contexts': path.resolve(__dirname, './contexts'),
        },
    },
});
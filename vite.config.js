const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');

module.exports = defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:4000',
                changeOrigin: true
            },
            '/ws': {
                target: 'ws://localhost:4000',
                ws: true
            }
        }
    }
});
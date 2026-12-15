import { defineConfig } from 'vitest/config';
// A pasta curriculo/ é outro app, com testes próprios (cd curriculo && npm test).
export default defineConfig({ test: { exclude: ['**/node_modules/**', 'curriculo/**'] } });

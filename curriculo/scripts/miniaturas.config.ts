import { defineConfig } from 'vitest/config';
// Usado só por "npm run miniaturas", fora da suíte de testes.
export default defineConfig({ test: { include: ['scripts/miniaturas.ts'], root: '.' } });

/**
 * Gera as imagens dos exemplos usadas nas páginas de modelo (public/modelos/*.png).
 * Rode com "npm run miniaturas" depois de mudar o layout do PDF ou um exemplo.
 * Precisa do pdftoppm (pacote poppler-utils).
 */
import { test } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gerarPdf } from '../src/lib/pdf';
import { exemplos } from '../src/lib/exemplos';
import { fontesDoDisco } from '../tests/fontes';

test('miniaturas dos exemplos', async () => {
  const fontes = fontesDoDisco();
  const destino = path.resolve('public/modelos');
  fs.mkdirSync(destino, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-'));
  for (const [id, ex] of Object.entries(exemplos)) {
    const { bytes } = await gerarPdf({ ...ex, id, atualizadoEm: 0 }, fontes);
    const pdf = path.join(tmp, `${id}.pdf`);
    fs.writeFileSync(pdf, bytes);
    execFileSync('pdftoppm', ['-png', '-singlefile', '-f', '1', '-scale-to-x', '840', '-scale-to-y', '-1', pdf, path.join(destino, id)]);
  }
}, 60_000);

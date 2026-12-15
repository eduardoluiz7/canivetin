import fs from 'node:fs';
import type { ArquivosFontes } from '../src/lib/pdf';

const ler = (p: string) => fs.readFileSync(`node_modules/@fontsource/${p}`);

/** As mesmas fontes que o navegador baixa, lidas do node_modules. */
export function fontesDoDisco(): ArquivosFontes {
  return {
    serif: {
      regular: ler('source-serif-4/files/source-serif-4-latin-400-normal.woff'),
      italico: ler('source-serif-4/files/source-serif-4-latin-400-italic.woff'),
      forte: ler('source-serif-4/files/source-serif-4-latin-600-normal.woff'),
    },
    sans: {
      regular: ler('public-sans/files/public-sans-latin-400-normal.woff'),
      italico: ler('public-sans/files/public-sans-latin-400-italic.woff'),
      forte: ler('public-sans/files/public-sans-latin-600-normal.woff'),
    },
  };
}

import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { assinar, extrair, juntar, lerIntervalos, organizar } from '../src/lib/pdf';

async function pdfDe(paginas: number, largura = 600) {
  const d = await PDFDocument.create();
  for (let i = 0; i < paginas; i++) d.addPage([largura + i, 800]);
  return d.save();
}
const larguras = async (b: Uint8Array) => (await PDFDocument.load(b)).getPages().map((p) => p.getWidth());

// PNG 1x1 transparente
const PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0));

describe('pdf', () => {
  it('junta na ordem', async () => {
    const r = await juntar([await pdfDe(2, 100), await pdfDe(1, 300)]);
    expect(await larguras(r)).toEqual([100, 101, 300]);
  });
  it('lê intervalos', () => {
    expect(lerIntervalos('1-3, 5', 6)).toEqual([[0, 1, 2], [4]]);
    expect(lerIntervalos('4-', 6)).toEqual([[3, 4, 5]]);
    expect(lerIntervalos('7', 6)).toHaveProperty('erro');
    expect(lerIntervalos('a', 6)).toHaveProperty('erro');
  });
  it('extrai e organiza', async () => {
    const base = await pdfDe(4, 100);
    expect(await larguras(await extrair(base, [3, 0]))).toEqual([103, 100]);
    const org = await PDFDocument.load(await organizar(base, [{ indice: 2, rotacao: 90 }, { indice: 1, rotacao: 0 }]));
    expect(org.getPageCount()).toBe(2);
    expect(org.getPage(0).getRotation().angle).toBe(90);
  });
  it('assina sem quebrar o arquivo', async () => {
    const r = await assinar(await pdfDe(2), [{ pagina: 1, png: PNG, x: 0.5, y: 0.8, largura: 0.3, altura: 0.1 }]);
    expect((await PDFDocument.load(r)).getPageCount()).toBe(2);
  });
});

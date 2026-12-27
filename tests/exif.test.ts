import { describe, expect, it } from 'vitest';
import { orientacaoJpeg } from '../src/lib/exif';

/** JPG mínimo: SOI, APP0, APP1 com um campo de orientação e SOS. */
function jpeg(orientacao: number, le: boolean) {
  const u16 = (n: number) => (le ? [n & 255, n >> 8] : [n >> 8, n & 255]);
  const u32 = (n: number) => (le ? [n, 0, 0, 0] : [0, 0, 0, n]);
  const tiff = [...(le ? [0x49, 0x49] : [0x4d, 0x4d]), ...u16(42), ...u32(8), ...u16(1), ...u16(0x0112), ...u16(3), ...u32(1), ...u16(orientacao), 0, 0, ...u32(0)];
  const app1 = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xe1, 0, app1.length + 2, ...app1, 0xff, 0xda, 0, 2]);
}

describe('orientação EXIF', () => {
  it('lê os oito valores nas duas ordens de bytes', () => {
    for (let o = 1; o <= 8; o++) {
      expect(orientacaoJpeg(jpeg(o, true))).toBe(o);
      expect(orientacaoJpeg(jpeg(o, false))).toBe(o);
    }
  });
  it('assume 1 sem EXIF, com valor inválido ou arquivo cortado', () => {
    expect(orientacaoJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0, 2]))).toBe(1);
    expect(orientacaoJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(1);
    expect(orientacaoJpeg(jpeg(9, true))).toBe(1);
    const inteiro = jpeg(6, true);
    for (let n = 0; n < 40; n++) expect(orientacaoJpeg(inteiro.slice(0, n))).toBe(1);
  });
});

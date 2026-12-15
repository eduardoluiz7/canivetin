/** Carrega as fontes do PDF e desenha a prévia com o PDF.js, os dois sob demanda. */
import type { ArquivosFontes } from '../lib/pdf';
import serifRegular from '@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff?url';
import serifItalico from '@fontsource/source-serif-4/files/source-serif-4-latin-400-italic.woff?url';
import serifForte from '@fontsource/source-serif-4/files/source-serif-4-latin-600-normal.woff?url';
import sansRegular from '@fontsource/public-sans/files/public-sans-latin-400-normal.woff?url';
import sansItalico from '@fontsource/public-sans/files/public-sans-latin-400-italic.woff?url';
import sansForte from '@fontsource/public-sans/files/public-sans-latin-600-normal.woff?url';

let fontesPromessa: Promise<ArquivosFontes> | null = null;

export function carregarFontes(): Promise<ArquivosFontes> {
  fontesPromessa ??= (async () => {
    const baixar = (u: string) => fetch(u).then((r) => {
      if (!r.ok) throw new Error(`Fonte não carregou: ${u}`);
      return r.arrayBuffer();
    });
    const [sr, si, sf, ar, ai, af] = await Promise.all([serifRegular, serifItalico, serifForte, sansRegular, sansItalico, sansForte].map(baixar));
    return { serif: { regular: sr, italico: si, forte: sf }, sans: { regular: ar, italico: ai, forte: af } };
  })();
  fontesPromessa.catch(() => (fontesPromessa = null));
  return fontesPromessa;
}

let pdfjsPromessa: Promise<typeof import('pdfjs-dist')> | null = null;

function pdfjs() {
  pdfjsPromessa ??= (async () => {
    const lib = await import('pdfjs-dist');
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    lib.GlobalWorkerOptions.workerSrc = worker.default;
    return lib;
  })();
  return pdfjsPromessa;
}

/** Desenha todas as páginas na largura pedida (pixels CSS). */
export async function desenharPaginas(bytes: Uint8Array, largura: number): Promise<HTMLCanvasElement[]> {
  const lib = await pdfjs();
  const tarefa = lib.getDocument({ data: bytes.slice() });
  const doc = await tarefa.promise;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const telas: HTMLCanvasElement[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const pagina = await doc.getPage(i);
    const base = pagina.getViewport({ scale: 1 });
    const viewport = pagina.getViewport({ scale: (largura / base.width) * dpr });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    canvas.style.width = `${largura}px`;
    canvas.style.aspectRatio = `${base.width} / ${base.height}`;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await pagina.render({ canvas, canvasContext: ctx, viewport }).promise;
    telas.push(canvas);
  }
  await tarefa.destroy();
  return telas;
}

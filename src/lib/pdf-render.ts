/** Renderização de páginas com o PDF.js, carregado sob demanda. */
import type { PDFDocumentProxy } from 'pdfjs-dist';

let pdfjsPromessa: Promise<typeof import('pdfjs-dist')> | null = null;

async function pdfjs() {
  pdfjsPromessa ??= (async () => {
    const lib = await import('pdfjs-dist');
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    lib.GlobalWorkerOptions.workerSrc = worker.default;
    return lib;
  })();
  return pdfjsPromessa;
}

export async function abrirPdf(bytes: Uint8Array, senha?: string): Promise<PDFDocumentProxy> {
  const lib = await pdfjs();
  // O PDF.js transfere o buffer pro worker; uma cópia mantém o original utilizável.
  return lib.getDocument({ data: bytes.slice(), password: senha }).promise;
}

/** Desenha a página (índice a partir de 0) num canvas com a largura pedida, em pixels CSS. */
export async function renderizarPagina(
  doc: PDFDocumentProxy,
  indice: number,
  opcoes: { largura?: number; escala?: number; rotacao?: number } = {},
): Promise<HTMLCanvasElement> {
  const pagina = await doc.getPage(indice + 1);
  const rotation = ((pagina.rotate + (opcoes.rotacao ?? 0)) % 360 + 360) % 360;
  const base = pagina.getViewport({ scale: 1, rotation });
  const escala = opcoes.escala ?? (opcoes.largura ?? 200) / base.width;
  const dpr = opcoes.escala ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  const viewport = pagina.getViewport({ scale: escala * dpr, rotation });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  if (!opcoes.escala) {
    canvas.style.width = `${Math.round(viewport.width / dpr)}px`;
    canvas.style.height = 'auto';
  }
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await pagina.render({ canvas, canvasContext: ctx, viewport }).promise;
  return canvas;
}

/** Operações em PDF com o pdf-lib. Tudo em memória, no navegador. */
import { PDFDocument, degrees } from 'pdf-lib';

export class ErroPdf extends Error {}

export async function carregar(bytes: Uint8Array): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (e) {
    if (String(e).includes('encrypted')) throw new ErroPdf('Esse PDF tem senha. Tire a senha antes de usar a ferramenta.');
    throw new ErroPdf('Não deu pra abrir esse arquivo. Ele é mesmo um PDF?');
  }
}

async function novo() {
  const d = await PDFDocument.create();
  d.setProducer('Canivetin');
  d.setCreator('ferramentas.canivetin.com.br');
  return d;
}

export async function contarPaginas(bytes: Uint8Array) {
  return (await carregar(bytes)).getPageCount();
}

/** Junta os PDFs na ordem recebida. */
export async function juntar(arquivos: Uint8Array[]): Promise<Uint8Array> {
  const saida = await novo();
  for (const bytes of arquivos) {
    const doc = await carregar(bytes);
    const paginas = await saida.copyPages(doc, doc.getPageIndices());
    paginas.forEach((p) => saida.addPage(p));
  }
  return saida.save();
}

/**
 * Lê intervalos como "1-3, 5, 8-" (páginas a partir de 1).
 * Devolve a lista de grupos, cada um com índices a partir de 0.
 */
export function lerIntervalos(texto: string, total: number): number[][] | { erro: string } {
  const partes = texto.split(/[,;]/).map((p) => p.trim()).filter(Boolean);
  if (!partes.length) return { erro: 'Diga quais páginas, por exemplo 1-3, 5.' };
  const grupos: number[][] = [];
  for (const parte of partes) {
    const m = /^(\d*)\s*-\s*(\d*)$/.exec(parte) ?? /^(\d+)$/.exec(parte);
    if (!m) return { erro: `Não entendi "${parte}".` };
    const ini = m[1] ? Number(m[1]) : 1;
    const fim = m.length === 2 ? ini : m[2] ? Number(m[2]) : total;
    if (ini < 1 || fim > total || ini > fim) return { erro: `O intervalo "${parte}" está fora das ${total} páginas.` };
    grupos.push(Array.from({ length: fim - ini + 1 }, (_, i) => ini - 1 + i));
  }
  return grupos;
}

/** Cria um PDF com as páginas indicadas, na ordem indicada. */
export async function extrair(bytes: Uint8Array, indices: number[]): Promise<Uint8Array> {
  const doc = await carregar(bytes);
  const saida = await novo();
  const paginas = await saida.copyPages(doc, indices);
  paginas.forEach((p) => saida.addPage(p));
  return saida.save();
}

export interface PaginaOrganizada {
  indice: number; // página original, a partir de 0
  rotacao: number; // graus extras: 0, 90, 180, 270
}

export async function organizar(bytes: Uint8Array, paginas: PaginaOrganizada[]): Promise<Uint8Array> {
  if (!paginas.length) throw new ErroPdf('O PDF precisa ficar com pelo menos uma página.');
  const doc = await carregar(bytes);
  const saida = await novo();
  const copiadas = await saida.copyPages(doc, paginas.map((p) => p.indice));
  copiadas.forEach((p, i) => {
    const atual = p.getRotation().angle;
    p.setRotation(degrees((((atual + paginas[i].rotacao) % 360) + 360) % 360));
    saida.addPage(p);
  });
  return saida.save();
}

export type TamanhoPagina = 'a4' | 'carta' | 'imagem';
const TAMANHOS = { a4: [595.28, 841.89], carta: [612, 792] } as const;

export interface ImagemParaPdf {
  bytes: Uint8Array;
  tipo: 'jpg' | 'png';
  largura: number;
  altura: number;
}

/** Uma imagem por página. Em A4 e Carta a página gira pra acompanhar fotos deitadas. */
export async function imagensParaPdf(imagens: ImagemParaPdf[], tamanho: TamanhoPagina, margem: number): Promise<Uint8Array> {
  const saida = await novo();
  for (const img of imagens) {
    const embutida = img.tipo === 'jpg' ? await saida.embedJpg(img.bytes) : await saida.embedPng(img.bytes);
    if (tamanho === 'imagem') {
      // 1 px = 0,75 pt (96 dpi), pra a página ter o tamanho "natural" da imagem.
      const w = img.largura * 0.75;
      const h = img.altura * 0.75;
      const pagina = saida.addPage([w + margem * 2, h + margem * 2]);
      pagina.drawImage(embutida, { x: margem, y: margem, width: w, height: h });
      continue;
    }
    let [pw, ph]: number[] = [...TAMANHOS[tamanho]];
    if (img.largura > img.altura) [pw, ph] = [ph, pw];
    const pagina = saida.addPage([pw, ph]);
    const escala = Math.min((pw - margem * 2) / img.largura, (ph - margem * 2) / img.altura);
    const w = img.largura * escala;
    const h = img.altura * escala;
    pagina.drawImage(embutida, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
  }
  return saida.save();
}

export interface Assinatura {
  pagina: number; // índice a partir de 0
  png: Uint8Array;
  // Posição e tamanho em fração da página visível (0 a 1), com origem no canto superior esquerdo.
  x: number;
  y: number;
  largura: number;
  altura: number;
}

/** Desenha as assinaturas nas páginas, respeitando a rotação de cada página. */
export async function assinar(bytes: Uint8Array, assinaturas: Assinatura[]): Promise<Uint8Array> {
  const doc = await carregar(bytes);
  const cache = new Map<Uint8Array, Awaited<ReturnType<PDFDocument['embedPng']>>>();
  for (const a of assinaturas) {
    let img = cache.get(a.png);
    if (!img) {
      img = await doc.embedPng(a.png);
      cache.set(a.png, img);
    }
    const pagina = doc.getPage(a.pagina);
    const { width: W, height: H } = pagina.getSize();
    const rot = ((pagina.getRotation().angle % 360) + 360) % 360;
    // Dimensões da página como aparece na tela.
    const [vw, vh] = rot === 90 || rot === 270 ? [H, W] : [W, H];
    const w = a.largura * vw;
    const h = a.altura * vh;
    const vx = a.x * vw;
    const vyTopo = a.y * vh;
    // Converte do sistema da tela (origem no topo) para o da página (origem embaixo, sem rotação).
    let x: number, y: number;
    if (rot === 0) {
      x = vx;
      y = H - vyTopo - h;
    } else if (rot === 90) {
      x = vyTopo;
      y = vx;
    } else if (rot === 180) {
      x = W - vx;
      y = vyTopo;
    } else {
      x = W - vyTopo;
      y = H - vx;
    }
    pagina.drawImage(img, { x, y, width: w, height: h, rotate: degrees(rot) });
  }
  return doc.save();
}

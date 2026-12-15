/** Entrada e saída de arquivos no navegador: soltar, escolher, baixar e zipar. */
import { zipSync } from 'fflate';

export function formatarBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} KB`;
  return `${(n / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;
}

export function baixar(nome: string, dados: Blob | Uint8Array, tipo = 'application/octet-stream') {
  const blob = dados instanceof Blob ? dados : new Blob([dados as BlobPart], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function baixarVarios(nomeZip: string, arquivos: { nome: string; dados: Uint8Array | Blob }[]) {
  if (arquivos.length === 1) return baixar(arquivos[0].nome, arquivos[0].dados);
  const entradas: Record<string, Uint8Array> = {};
  for (const a of arquivos) {
    entradas[a.nome] = a.dados instanceof Blob ? new Uint8Array(await a.dados.arrayBuffer()) : a.dados;
  }
  baixar(nomeZip, zipSync(entradas, { level: 0 }), 'application/zip');
}

export function semExtensao(nome: string) {
  return nome.replace(/\.[^.]+$/, '');
}

/**
 * Liga uma área de soltar arquivos (o <label> do componente ArquivoEntrada).
 * Aceita clicar, arrastar e colar.
 */
export function ligarEntrada(id: string, aoReceber: (arquivos: File[]) => void, filtro?: (f: File) => boolean) {
  const area = document.getElementById(id) as HTMLLabelElement;
  const input = area.querySelector('input[type=file]') as HTMLInputElement;
  const entregar = (lista: FileList | File[] | null | undefined) => {
    const arquivos = Array.from(lista ?? []).filter((f) => (filtro ? filtro(f) : true));
    if (arquivos.length) aoReceber(arquivos);
  };
  input.addEventListener('change', () => {
    entregar(input.files);
    input.value = '';
  });
  area.addEventListener('dragover', (e) => {
    e.preventDefault();
    area.dataset.arrastando = '';
  });
  area.addEventListener('dragleave', () => delete area.dataset.arrastando);
  area.addEventListener('drop', (e) => {
    e.preventDefault();
    delete area.dataset.arrastando;
    entregar(e.dataTransfer?.files);
  });
  document.addEventListener('paste', (e) => entregar(e.clipboardData?.files));
}

export const ehPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
export const ehImagem = (f: File) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name);

/** Carrega uma imagem (JPG, PNG, WebP, GIF...) num elemento <img> já decodificado. */
export function carregarImagem(arquivo: Blob): Promise<HTMLImageElement> {
  return new Promise((ok, erro) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => erro(new Error('Não deu pra abrir essa imagem.'));
    img.src = url;
  });
}

export function canvasParaBlob(c: HTMLCanvasElement, tipo: string, qualidade?: number): Promise<Blob> {
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error('Falha ao gerar a imagem.'))), tipo, qualidade));
}

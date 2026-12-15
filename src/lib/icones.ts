/** Ícones de traço usados nos botões das ferramentas de arquivo. */
const svg = (d: string) =>
  `<svg viewBox="0 0 16 16" class="size-4" fill="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const ICONE = {
  cima: svg('M8 13V3m0 0L4 7m4-4 4 4'),
  baixo: svg('M8 3v10m0 0 4-4m-4 4L4 9'),
  esquerda: svg('M13 8H3m0 0 4-4M3 8l4 4'),
  direita: svg('M3 8h10m0 0-4-4m4 4-4 4'),
  xis: svg('m4 4 8 8m0-8-8 8'),
  girar: svg('M13 8a5 5 0 1 1-1.6-3.7M13 3v2.6h-2.6'),
  baixar: svg('M8 2.5v8m0 0L4.8 7.3M8 10.5l3.2-3.2M3 13.5h10'),
};

import { el } from './ui';

export function botaoIcone(rotulo: string, icone: string, acao: () => void, desativado = false) {
  const b = el('button', 'botao size-9 shrink-0 !p-0');
  b.type = 'button';
  b.setAttribute('aria-label', rotulo);
  b.title = rotulo;
  b.innerHTML = icone;
  b.disabled = desativado;
  b.addEventListener('click', acao);
  return b;
}

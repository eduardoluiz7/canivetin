/** Utilitários de interface usados pelos scripts das páginas. */

export const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const pct = (n: number, casas = 0) =>
  `${(n * 100).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })}%`;

/** Lê "3.500,50", "3500,50" ou "3500.50". Vazio ou inválido vira null. */
export function lerMoeda(v: string): number | null {
  const limpo = v.replace(/[^\d,.-]/g, '').trim();
  if (!limpo) return null;
  const normal = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  const n = Number(normal);
  return Number.isFinite(n) ? n : null;
}

export function formatarCampoMoeda(input: HTMLInputElement) {
  const n = lerMoeda(input.value);
  if (n !== null) input.value = n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Formata ao sair do campo todos os inputs marcados com data-moeda. */
export function ligarCamposMoeda(raiz: ParentNode = document) {
  raiz.querySelectorAll<HTMLInputElement>('input[data-moeda]').forEach((el) =>
    el.addEventListener('blur', () => formatarCampoMoeda(el)),
  );
}

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  classe = '',
  texto?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/** Linha "rótulo .... valor" do painel de resultado. */
export function linhaValor(rotulo: string, valor: string, opcoes: { detalhe?: string; negativo?: boolean; forte?: boolean } = {}) {
  const tr = el('tr', `align-top ${opcoes.forte ? 'border-t border-linha-forte' : 'border-b border-linha'}`);
  const th = el('th', `py-2.5 pr-4 text-left ${opcoes.forte ? 'font-medium' : 'font-normal'}`);
  th.scope = 'row';
  th.append(el('span', 'block text-tinta', rotulo));
  if (opcoes.detalhe) th.append(el('span', 'block text-xs text-cinza', opcoes.detalhe));
  const td = el(
    'td',
    `num py-2.5 text-right whitespace-nowrap ${opcoes.negativo ? 'text-vermelho' : ''} ${opcoes.forte ? 'font-medium' : ''}`,
    (opcoes.negativo ? '− ' : '') + valor,
  );
  tr.append(th, td);
  return tr;
}

export function hojeISO() {
  const h = new Date();
  return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
}

declare global {
  interface Window {
    goatcounter?: { count?: (o: { path: string; title?: string; event?: boolean }) => void };
  }
}

const jaRegistrados = new Set<string>();

/**
 * Conta um uso da ferramenta (uma vez por visita à página) como evento no GoatCounter.
 * Não envia nenhum valor digitado, só o nome do evento.
 */
export function registrarUso(evento: string) {
  if (jaRegistrados.has(evento)) return;
  const gc = window.goatcounter;
  if (!gc?.count) return;
  jaRegistrados.add(evento);
  gc.count({ path: evento, title: evento, event: true });
}

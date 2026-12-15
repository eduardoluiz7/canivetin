/**
 * Guarda os currículos no localStorage do navegador. Nada vai para servidor:
 * por isso existe o backup em arquivo, para levar a outro aparelho.
 */
import { curriculoVazio, normalizar, novoId, type Curriculo } from './tipos';

const CHAVE = 'canivetin-curriculo:v1';

interface Estado {
  atual: string;
  lista: Curriculo[];
}

function ler(): Estado | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const dados = JSON.parse(bruto) as { atual?: string; lista?: unknown[] };
    const lista = (dados.lista ?? []).map(normalizar);
    if (!lista.length) return null;
    const atual = lista.some((c) => c.id === dados.atual) ? dados.atual! : lista[0].id;
    return { atual, lista };
  } catch {
    return null;
  }
}

let estado: Estado = { atual: '', lista: [] };

export function carregar(): Estado {
  estado = ler() ?? (() => {
    const cv = curriculoVazio();
    return { atual: cv.id, lista: [cv] };
  })();
  return estado;
}

/** Devolve false quando o navegador não deixa salvar (modo anônimo antigo, armazenamento cheio). */
export function salvar(): boolean {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

export const lista = () => estado.lista;
export const atual = () => estado.lista.find((c) => c.id === estado.atual) ?? estado.lista[0];

export function selecionar(id: string) {
  if (estado.lista.some((c) => c.id === id)) estado.atual = id;
  salvar();
}

export function adicionar(cv: Curriculo) {
  estado.lista.unshift(cv);
  estado.atual = cv.id;
  salvar();
}

export function duplicar(origem: Curriculo, mudancas: Partial<Curriculo> = {}): Curriculo {
  const copia: Curriculo = { ...structuredClone(origem), ...mudancas, id: novoId(), atualizadoEm: Date.now() };
  adicionar(copia);
  return copia;
}

export function remover(id: string) {
  estado.lista = estado.lista.filter((c) => c.id !== id);
  if (!estado.lista.length) estado.lista.push(curriculoVazio());
  if (!estado.lista.some((c) => c.id === estado.atual)) estado.atual = estado.lista[0].id;
  salvar();
}

/** Um currículo está vazio quando a pessoa ainda não digitou nada de conteúdo. */
export function vazio(cv: Curriculo): boolean {
  const p = cv.pessoal;
  return (
    !p.nome.trim() && !p.email.trim() && !cv.resumo.trim() &&
    cv.experiencias.every((x) => !x.cargo.trim() && !x.empresa.trim() && !x.descricao.trim()) &&
    cv.formacao.every((x) => !x.curso.trim() && !x.instituicao.trim()) && !cv.habilidades.trim()
  );
}

export function exportarJson(cv: Curriculo): Blob {
  return new Blob([JSON.stringify({ formato: 'canivetin-curriculo', versao: 1, curriculo: cv }, null, 2)], { type: 'application/json' });
}

export function importarJson(texto: string): Curriculo {
  const dados = JSON.parse(texto) as { formato?: string; curriculo?: unknown };
  if (dados.formato !== 'canivetin-curriculo' || !dados.curriculo) throw new Error('Arquivo não é um backup do Canivetin Currículo.');
  return { ...normalizar(dados.curriculo), id: novoId(), atualizadoEm: Date.now() };
}

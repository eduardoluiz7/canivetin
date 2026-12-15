/** Modelo de dados do currículo e textos fixos em português e inglês. */

export type Idioma = 'pt' | 'en';
export type ModeloId = 'classico' | 'moderno' | 'compacto' | 'executivo';
export type CorId = 'tinta' | 'cobalto' | 'verde' | 'vinho' | 'petroleo';
export type Nivel = 'basico' | 'intermediario' | 'avancado' | 'fluente' | 'nativo';

/** Mês e ano no formato "2024-03". Vazio quando não informado. */
export type MesAno = string;

export interface Experiencia {
  cargo: string;
  empresa: string;
  cidade: string;
  inicio: MesAno;
  fim: MesAno;
  atual: boolean;
  /** Uma realização por linha. Cada linha vira um tópico no PDF. */
  descricao: string;
}

export interface Formacao {
  curso: string;
  instituicao: string;
  inicio: MesAno;
  fim: MesAno;
  atual: boolean;
  descricao: string;
}

export interface Curso {
  nome: string;
  instituicao: string;
  ano: string;
}

export interface IdiomaFalado {
  idioma: string;
  nivel: Nivel;
}

export interface Curriculo {
  id: string;
  /** Nome que a pessoa dá a esta versão, só aparece na lista de currículos. */
  apelido: string;
  atualizadoEm: number;
  idioma: Idioma;
  modelo: ModeloId;
  cor: CorId;
  pessoal: {
    nome: string;
    cargo: string;
    email: string;
    telefone: string;
    cidade: string;
    linkedin: string;
    site: string;
  };
  resumo: string;
  experiencias: Experiencia[];
  formacao: Formacao[];
  habilidades: string;
  idiomas: IdiomaFalado[];
  cursos: Curso[];
  adicionais: string;
}

export const modelos: { id: ModeloId; nome: string; descricao: string }[] = [
  { id: 'classico', nome: 'Clássico', descricao: 'Serifado e centralizado. Vai bem em qualquer área.' },
  { id: 'moderno', nome: 'Moderno', descricao: 'Sem serifa, com títulos na cor escolhida.' },
  { id: 'compacto', nome: 'Compacto', descricao: 'Letra menor e margens curtas, cabe mais numa página.' },
  { id: 'executivo', nome: 'Executivo', descricao: 'Títulos na margem esquerda, para trajetórias longas.' },
];

export const cores: { id: CorId; nome: string; hex: string }[] = [
  { id: 'tinta', nome: 'Azul-marinho', hex: '#1b2240' },
  { id: 'cobalto', nome: 'Cobalto', hex: '#2342d6' },
  { id: 'verde', nome: 'Verde', hex: '#1d6b45' },
  { id: 'vinho', nome: 'Vinho', hex: '#8a2335' },
  { id: 'petroleo', nome: 'Petróleo', hex: '#155e75' },
];

export const niveis: Nivel[] = ['basico', 'intermediario', 'avancado', 'fluente', 'nativo'];

export const textos = {
  pt: {
    resumo: 'Resumo',
    experiencias: 'Experiência profissional',
    formacao: 'Formação',
    habilidades: 'Habilidades',
    idiomas: 'Idiomas',
    cursos: 'Cursos e certificações',
    adicionais: 'Informações adicionais',
    atual: 'atual',
    cursando: 'cursando',
    meses: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    niveis: { basico: 'Básico', intermediario: 'Intermediário', avancado: 'Avançado', fluente: 'Fluente', nativo: 'Nativo' },
    tituloDoc: 'Currículo',
  },
  en: {
    resumo: 'Summary',
    experiencias: 'Professional experience',
    formacao: 'Education',
    habilidades: 'Skills',
    idiomas: 'Languages',
    cursos: 'Courses and certifications',
    adicionais: 'Additional information',
    atual: 'Present',
    cursando: 'In progress',
    meses: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    niveis: { basico: 'Basic', intermediario: 'Intermediate', avancado: 'Advanced', fluente: 'Fluent', nativo: 'Native' },
    tituloDoc: 'Resume',
  },
} as const;

export function novoId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export const experienciaVazia = (): Experiencia => ({ cargo: '', empresa: '', cidade: '', inicio: '', fim: '', atual: false, descricao: '' });
export const formacaoVazia = (): Formacao => ({ curso: '', instituicao: '', inicio: '', fim: '', atual: false, descricao: '' });
export const cursoVazio = (): Curso => ({ nome: '', instituicao: '', ano: '' });
export const idiomaVazio = (): IdiomaFalado => ({ idioma: '', nivel: 'intermediario' });

export function curriculoVazio(): Curriculo {
  return {
    id: novoId(),
    apelido: 'Meu currículo',
    atualizadoEm: Date.now(),
    idioma: 'pt',
    modelo: 'classico',
    cor: 'tinta',
    pessoal: { nome: '', cargo: '', email: '', telefone: '', cidade: '', linkedin: '', site: '' },
    resumo: '',
    experiencias: [experienciaVazia()],
    formacao: [formacaoVazia()],
    habilidades: '',
    idiomas: [],
    cursos: [],
    adicionais: '',
  };
}

/**
 * Completa um objeto lido do navegador ou de um arquivo de backup com os campos que faltarem,
 * para versões antigas ou arquivos editados à mão não quebrarem o editor.
 */
export function normalizar(bruto: unknown): Curriculo {
  const base = curriculoVazio();
  if (!bruto || typeof bruto !== 'object') return base;
  const b = bruto as Partial<Curriculo>;
  const texto = (v: unknown) => (typeof v === 'string' ? v : '');
  const lista = <T>(v: unknown, vazio: () => T): T[] =>
    Array.isArray(v) ? v.filter((x) => x && typeof x === 'object').map((x) => ({ ...vazio(), ...x })) : [];
  return {
    id: texto(b.id) || base.id,
    apelido: texto(b.apelido) || base.apelido,
    atualizadoEm: typeof b.atualizadoEm === 'number' ? b.atualizadoEm : Date.now(),
    idioma: b.idioma === 'en' ? 'en' : 'pt',
    modelo: modelos.some((m) => m.id === b.modelo) ? (b.modelo as ModeloId) : base.modelo,
    cor: cores.some((c) => c.id === b.cor) ? (b.cor as CorId) : base.cor,
    pessoal: { ...base.pessoal, ...(b.pessoal ?? {}) },
    resumo: texto(b.resumo),
    experiencias: lista(b.experiencias, experienciaVazia),
    formacao: lista(b.formacao, formacaoVazia),
    habilidades: texto(b.habilidades),
    idiomas: lista(b.idiomas, idiomaVazio).map((i) => ({ ...i, nivel: niveis.includes(i.nivel) ? i.nivel : 'intermediario' })),
    cursos: lista(b.cursos, cursoVazio),
    adicionais: texto(b.adicionais),
  };
}

/** "2024-03" vira "mar 2024" (ou "Mar 2024"). Só o ano também é aceito. */
export function formatarMesAno(v: MesAno, idioma: Idioma): string {
  const [ano, mes] = v.split('-');
  if (!ano) return '';
  const m = Number(mes);
  return m >= 1 && m <= 12 ? `${textos[idioma].meses[m - 1]} ${ano}` : ano;
}

export function periodo(inicio: MesAno, fim: MesAno, atual: boolean, idioma: Idioma, emAndamento: string = textos[idioma].atual): string {
  const i = formatarMesAno(inicio, idioma);
  const f = atual ? emAndamento : formatarMesAno(fim, idioma);
  if (i && f) return `${i} – ${f}`;
  return i || f;
}

/** Linhas não vazias de um campo de tópicos, sem marcadores digitados pela pessoa. */
export function topicos(texto: string): string[] {
  return texto
    .split('\n')
    .map((l) => l.replace(/^\s*[-•*–·]\s*/, '').trim())
    .filter(Boolean);
}

/** Separa por vírgula, ponto e vírgula ou linha, sem cortar o que está entre parênteses. */
export function listaHabilidades(texto: string): string[] {
  const itens: string[] = [];
  let atual = '';
  let nivel = 0;
  for (const ch of texto) {
    if (ch === '(') nivel++;
    if (ch === ')') nivel = Math.max(0, nivel - 1);
    if (nivel === 0 && /[,;\n]/.test(ch)) {
      itens.push(atual);
      atual = '';
    } else atual += ch;
  }
  itens.push(atual);
  return itens.map((s) => s.trim()).filter(Boolean);
}

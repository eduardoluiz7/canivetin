/**
 * Editor do currículo. O estado é um objeto Curriculo; cada campo do formulário
 * aponta para uma propriedade dele com data-campo. Qualquer mudança salva no
 * navegador e agenda uma nova prévia.
 */
import * as banco from '../lib/armazenamento';
import { revisar } from '../lib/pontuacao';
import { areas } from '../lib/dicas';
import { exemplos } from '../lib/exemplos';
import {
  curriculoVazio,
  cursoVazio,
  experienciaVazia,
  formacaoVazia,
  idiomaVazio,
  listaHabilidades,
  novoId,
  type Curriculo,
} from '../lib/tipos';
import { carregarFontes, desenharPaginas } from './previa';

// O pdf-lib e as fontes são pesados: só carregam depois que o formulário já está na tela.
const modPdf = () => import('../lib/pdf');
import { registrarUso } from '../lib/uso';

type NomeLista = 'experiencias' | 'formacao' | 'cursos' | 'idiomas';
const fabricas: Record<NomeLista, () => object> = {
  experiencias: experienciaVazia,
  formacao: formacaoVazia,
  cursos: cursoVazio,
  idiomas: idiomaVazio,
};

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const form = $<HTMLFormElement>('form-cv');
let cv: Curriculo;
let paginas = 1;

// ---------- Utilidades ----------

let contadorIds = 0;
/** Os modelos repetem ids ao serem clonados; cada cópia ganha ids próprios. */
function novosIds(raiz: HTMLElement) {
  raiz.querySelectorAll<HTMLLabelElement>('label[for]').forEach((l) => {
    const alvo = raiz.querySelector<HTMLElement>(`#${CSS.escape(l.htmlFor)}`);
    const id = `i${++contadorIds}`;
    if (alvo) alvo.id = id;
    l.htmlFor = id;
  });
}

let avisoTimer = 0;
function avisar(texto: string) {
  const a = $('aviso');
  a.textContent = texto;
  a.classList.add('visivel');
  clearTimeout(avisoTimer);
  avisoTimer = window.setTimeout(() => a.classList.remove('visivel'), 2600);
}

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Textareas crescem com o texto, sem barra de rolagem interna. */
function ajustarAltura(el: HTMLTextAreaElement) {
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + 2}px`;
}
function ajustarTodas(raiz: ParentNode) {
  requestAnimationFrame(() => raiz.querySelectorAll<HTMLTextAreaElement>('textarea').forEach(ajustarAltura));
}

// ---------- Leitura e escrita dos campos ----------

function lerCaminho(obj: unknown, caminho: string): unknown {
  return caminho.split('.').reduce<any>((o, k) => (o == null ? o : o[k]), obj);
}
function escreverCaminho(obj: any, caminho: string, valor: unknown) {
  const partes = caminho.split('.');
  const ultimo = partes.pop()!;
  const alvo = partes.reduce((o, k) => o[k], obj);
  alvo[ultimo] = valor;
}

function preencherMesAno(fs: HTMLElement, valor: string) {
  const [ano = '', mes = ''] = valor.split('-');
  fs.querySelector<HTMLSelectElement>('[data-parte="ano"]')!.value = ano;
  fs.querySelector<HTMLSelectElement>('[data-parte="mes"]')!.value = mes;
}
function lerMesAno(fs: HTMLElement): string {
  const ano = fs.querySelector<HTMLSelectElement>('[data-parte="ano"]')!.value;
  const mes = fs.querySelector<HTMLSelectElement>('[data-parte="mes"]')!.value;
  if (!ano && !mes) return '';
  return mes ? `${ano}-${mes}` : ano;
}

/** Preenche um conjunto de campos (o formulário todo ou um item) a partir de um objeto. */
function preencherCampos(raiz: ParentNode, fonte: object, ignorarListas = true) {
  raiz.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[data-campo]').forEach((el) => {
    if (ignorarListas && el.closest('[data-lista]')) return;
    const v = lerCaminho(fonte, el.dataset.campo!);
    if (el instanceof HTMLInputElement && el.type === 'checkbox') el.checked = Boolean(v);
    else el.value = typeof v === 'string' ? v : '';
  });
  raiz.querySelectorAll<HTMLElement>('[data-mesano]').forEach((fs) => {
    if (ignorarListas && fs.closest('[data-lista]')) return;
    preencherMesAno(fs, String(lerCaminho(fonte, fs.dataset.mesano!) ?? ''));
  });
}

function resumoItem(lista: NomeLista, item: any): string {
  if (lista === 'experiencias') return [item.cargo, item.empresa].filter((s: string) => s?.trim()).join(' · ') || 'Nova experiência';
  if (lista === 'formacao') return [item.curso, item.instituicao].filter((s: string) => s?.trim()).join(' · ') || 'Nova formação';
  return '';
}

function atualizarFim(li: HTMLElement, atual: boolean) {
  const fim = li.querySelector<HTMLElement>('[data-mesano="fim"]');
  if (!fim) return;
  fim.querySelectorAll('select').forEach((s) => (s.disabled = atual));
  fim.classList.toggle('desligado', atual);
}

function desenharLista(lista: NomeLista) {
  const ol = form.querySelector<HTMLOListElement>(`[data-lista="${lista}"]`)!;
  const tpl = $<HTMLTemplateElement>(`tpl-${lista}`);
  ol.replaceChildren();
  (cv[lista] as object[]).forEach((item, i) => {
    const li = (tpl.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLLIElement;
    li.dataset.indice = String(i);
    novosIds(li);
    preencherCampos(li, item, false);
    const r = li.querySelector('[data-resumo]');
    if (r) r.textContent = resumoItem(lista, item);
    li.querySelector<HTMLButtonElement>('[data-mover="-1"]')?.toggleAttribute('disabled', i === 0);
    li.querySelector<HTMLButtonElement>('[data-mover="1"]')?.toggleAttribute('disabled', i === cv[lista].length - 1);
    atualizarFim(li, Boolean((item as { atual?: boolean }).atual));
    ol.append(li);
  });
  ajustarTodas(ol);
}

function desenharTudo() {
  preencherCampos(form, cv);
  ajustarTodas(form);
  (Object.keys(fabricas) as NomeLista[]).forEach(desenharLista);
  document.querySelectorAll<HTMLInputElement>('input[name="modelo"]').forEach((r) => (r.checked = r.value === cv.modelo));
  document.querySelectorAll<HTMLInputElement>('input[name="idioma"]').forEach((r) => (r.checked = r.value === cv.idioma));
  document.querySelectorAll<HTMLInputElement>('input[name="cor"]').forEach((r) => (r.checked = r.value === cv.cor));
  $('aviso-idioma').hidden = cv.idioma !== 'en';
  contarResumo();
  desenharListaCurriculos();
  desenharSugestoes();
  atualizarRevisao();
  agendarPrevia(0);
}

function desenharListaCurriculos() {
  const sel = $<HTMLSelectElement>('lista-cv');
  sel.replaceChildren(
    ...banco.lista().map((c) => {
      const o = document.createElement('option');
      o.value = c.id;
      o.textContent = c.apelido + (c.idioma === 'en' && !/ingl/i.test(c.apelido) ? ' (EN)' : '');
      o.selected = c.id === cv.id;
      return o;
    }),
  );
}

function contarResumo() {
  const n = cv.resumo.trim().length;
  $('conta-resumo').textContent = n ? `${n} caracteres` : '';
}

// ---------- Salvamento ----------

let salvarTimer = 0;
function mudou() {
  cv.atualizadoEm = Date.now();
  clearTimeout(salvarTimer);
  salvarTimer = window.setTimeout(() => {
    const ok = banco.salvar();
    $('status-salvo').textContent = ok
      ? 'Salvo neste navegador.'
      : 'Este navegador não deixou salvar. Baixe o PDF ou o backup antes de fechar.';
  }, 400);
  atualizarRevisao();
  agendarPrevia();
}

form.addEventListener('input', (ev) => {
  const el = ev.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  const li = el.closest<HTMLElement>('[data-indice]');
  const nomeLista = li?.closest<HTMLElement>('[data-lista]')?.dataset.lista as NomeLista | undefined;
  const alvo: any = li && nomeLista ? cv[nomeLista][Number(li.dataset.indice)] : cv;

  const mesano = el.closest<HTMLElement>('[data-mesano]');
  if (mesano) {
    escreverCaminho(alvo, mesano.dataset.mesano!, lerMesAno(mesano));
  } else if (el.dataset.campo) {
    const valor = el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : el.value;
    escreverCaminho(alvo, el.dataset.campo, valor);
    if (el.dataset.campo === 'atual' && li) atualizarFim(li, Boolean(valor));
  } else return;

  if (li && nomeLista) {
    const r = li.querySelector('[data-resumo]');
    if (r) r.textContent = resumoItem(nomeLista, alvo);
  }
  if (el.dataset.campo === 'resumo') contarResumo();
  if (el instanceof HTMLTextAreaElement) ajustarAltura(el);
  mudou();
});
// Selects e checkboxes disparam "change" em alguns navegadores sem "input".
form.addEventListener('change', (ev) => {
  const el = ev.target as HTMLElement;
  if (el instanceof HTMLSelectElement || (el instanceof HTMLInputElement && el.type === 'checkbox')) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

form.addEventListener('click', (ev) => {
  const bt = (ev.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!bt) return;
  if (bt.dataset.adicionar) {
    const lista = bt.dataset.adicionar as NomeLista;
    (cv[lista] as object[]).push(fabricas[lista]());
    desenharLista(lista);
    const ultimo = form.querySelector<HTMLElement>(`[data-lista="${lista}"] > li:last-child`);
    ultimo?.querySelector<HTMLElement>('input, textarea')?.focus();
    mudou();
    return;
  }
  const li = bt.closest<HTMLElement>('[data-indice]');
  const lista = li?.closest<HTMLElement>('[data-lista]')?.dataset.lista as NomeLista | undefined;
  if (!li || !lista) return;
  const i = Number(li.dataset.indice);
  const itens = cv[lista] as object[];
  if (bt.hasAttribute('data-remover')) {
    const removido = itens.splice(i, 1)[0];
    desenharLista(lista);
    mudou();
    desfazer = () => {
      itens.splice(i, 0, removido);
      desenharLista(lista);
      mudou();
    };
    avisarComDesfazer('Item removido.');
  } else if (bt.dataset.mover) {
    const j = i + Number(bt.dataset.mover);
    if (j < 0 || j >= itens.length) return;
    [itens[i], itens[j]] = [itens[j], itens[i]];
    desenharLista(lista);
    form.querySelector<HTMLElement>(`[data-lista="${lista}"] > li:nth-child(${j + 1}) [data-mover="${bt.dataset.mover}"]`)?.focus();
    mudou();
  }
});

let desfazer: (() => void) | null = null;
function avisarComDesfazer(texto: string) {
  const a = $('aviso');
  a.replaceChildren(document.createTextNode(texto + ' '));
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'Desfazer';
  b.addEventListener('click', () => {
    desfazer?.();
    desfazer = null;
    a.classList.remove('visivel');
  });
  a.append(b);
  a.classList.add('visivel');
  clearTimeout(avisoTimer);
  avisoTimer = window.setTimeout(() => a.classList.remove('visivel'), 6000);
}

// Aparência
document.querySelectorAll<HTMLInputElement>('input[name="modelo"], input[name="idioma"], input[name="cor"]').forEach((r) =>
  r.addEventListener('change', () => {
    if (r.name === 'modelo') cv.modelo = r.value as Curriculo['modelo'];
    if (r.name === 'cor') cv.cor = r.value as Curriculo['cor'];
    if (r.name === 'idioma') {
      cv.idioma = r.value as Curriculo['idioma'];
      $('aviso-idioma').hidden = cv.idioma !== 'en';
      desenharSugestoes();
      desenharListaCurriculos();
    }
    mudou();
    agendarPrevia(0);
  }),
);

// ---------- Prévia ----------

let previaTimer = 0;
let geracao = 0;
let ultimoPdf: { bytes: Uint8Array; versao: number } | null = null;

function agendarPrevia(atraso = 350) {
  clearTimeout(previaTimer);
  previaTimer = window.setTimeout(atualizarPrevia, atraso);
}

async function atualizarPrevia() {
  const minha = ++geracao;
  const caixa = $('paginas');
  const info = $('info-paginas');
  try {
    const [{ gerarPdf }, fontes] = await Promise.all([modPdf(), carregarFontes()]);
    const r = await gerarPdf(cv, fontes);
    if (minha !== geracao) return;
    ultimoPdf = { bytes: r.bytes, versao: cv.atualizadoEm };
    paginas = r.paginas;
    atualizarRevisao();
    // A prévia só é desenhada quando está visível (no celular ela fica escondida até abrir).
    const largura = Math.min(caixa.clientWidth, 720);
    if (largura < 50) {
      info.textContent = '';
      return;
    }
    const telas = await desenharPaginas(r.bytes, largura);
    if (minha !== geracao) return;
    telas.forEach((c, i) => {
      c.setAttribute('role', 'img');
      c.setAttribute('aria-label', `Página ${i + 1} de ${telas.length}`);
      c.className = 'pagina';
    });
    caixa.replaceChildren(...telas);
    if (banco.vazio(cv)) {
      info.replaceChildren('Sem ideia de por onde começar? ');
      const a = document.createElement('a');
      a.href = '/?exemplo=geral';
      a.className = 'text-cobalto underline underline-offset-2';
      a.textContent = 'Abra um exemplo pronto';
      info.append(a, '.');
      return;
    }
    info.textContent =
      r.paginas === 1 ? '1 página, tamanho A4' : `${r.paginas} páginas, tamanho A4${r.paginas > 2 ? '. Tente o modelo Compacto ou corte itens antigos.' : ''}`;
  } catch (erro) {
    if (minha !== geracao) return;
    console.error(erro);
    info.textContent = 'Não foi possível desenhar a prévia. Verifique a conexão e recarregue a página.';
  }
}

let larguraAnterior = 0;
new ResizeObserver(([e]) => {
  const w = Math.round(e.contentRect.width);
  if (Math.abs(w - larguraAnterior) > 8) {
    larguraAnterior = w;
    agendarPrevia(150);
  }
}).observe($('paginas'));

async function baixar(bt: HTMLButtonElement) {
  if (!cv.pessoal.nome.trim()) {
    avisar('Coloque seu nome antes de baixar.');
    form.querySelector<HTMLInputElement>('[data-campo="pessoal.nome"]')?.focus();
    fecharPrevia();
    return;
  }
  bt.disabled = true;
  try {
    const { gerarPdf, nomeArquivo } = await modPdf();
    const bytes = ultimoPdf && ultimoPdf.versao === cv.atualizadoEm ? ultimoPdf.bytes : (await gerarPdf(cv, await carregarFontes())).bytes;
    baixarBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), nomeArquivo(cv));
    registrarUso('curriculo-baixar-pdf');
    registrarUso(`curriculo-modelo-${cv.modelo}`);
  } catch (erro) {
    console.error(erro);
    avisar('Não foi possível gerar o PDF. Tente de novo.');
  } finally {
    bt.disabled = false;
  }
}
$<HTMLButtonElement>('baixar').addEventListener('click', (e) => baixar(e.currentTarget as HTMLButtonElement));
$<HTMLButtonElement>('baixar-celular').addEventListener('click', (e) => baixar(e.currentTarget as HTMLButtonElement));

// Prévia em tela cheia no celular
function abrirPrevia() {
  $('previa').classList.add('aberta');
  document.documentElement.classList.add('travado');
  agendarPrevia(0);
  $('fechar-previa').focus();
}
function fecharPrevia() {
  if (!$('previa').classList.contains('aberta')) return;
  $('previa').classList.remove('aberta');
  document.documentElement.classList.remove('travado');
  $('abrir-previa').focus();
}
$('abrir-previa').addEventListener('click', abrirPrevia);
$('fechar-previa').addEventListener('click', fecharPrevia);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fecharPrevia();
});

// ---------- Revisão ----------

const iconeOk = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const iconeFalta = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.25" stroke="currentColor" stroke-width="1.5"/></svg>';

function atualizarRevisao() {
  const r = revisar(cv, paginas);
  $('nota').textContent = String(r.nota);
  $('nota-aba').textContent = String(r.nota);
  const ul = $('lista-revisao');
  ul.replaceChildren(
    ...[...r.itens]
      .sort((a, b) => Number(a.ok) - Number(b.ok) || b.peso - a.peso)
      .map((i) => {
        const li = document.createElement('li');
        li.className = `revisao-item ${i.ok ? 'ok' : ''}`;
        li.innerHTML = i.ok ? iconeOk : iconeFalta;
        const corpo = document.createElement('div');
        const t = document.createElement('p');
        t.className = 'font-medium text-tinta';
        t.textContent = i.titulo;
        const d = document.createElement('p');
        d.className = 'mt-0.5 text-sm text-grafite';
        d.textContent = i.dica;
        corpo.append(t, d);
        li.append(corpo);
        return li;
      }),
  );
}

// Abas
const abas = [$('aba-conteudo'), $('aba-revisao')];
function mostrarAba(qual: number) {
  abas.forEach((a, i) => a.setAttribute('aria-selected', String(i === qual)));
  form.hidden = qual !== 0;
  $('painel-revisao').hidden = qual !== 1;
  if (qual === 1) registrarUso('curriculo-revisao');
}
abas.forEach((a, i) => a.addEventListener('click', () => mostrarAba(i)));
abas.forEach((a, i) =>
  a.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const j = (i + 1) % 2;
      abas[j].focus();
      mostrarAba(j);
    }
  }),
);

// ---------- Ideias por área ----------

let ultimaDescricao: HTMLTextAreaElement | null = null;
form.addEventListener('focusin', (e) => {
  const el = e.target as HTMLElement;
  if (el instanceof HTMLTextAreaElement && el.dataset.campo === 'descricao') ultimaDescricao = el;
});

function areaAtual() {
  return areas.find((a) => a.id === $<HTMLSelectElement>('area').value) ?? areas[0];
}

function ficha(texto: string, ao: () => void) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ficha';
  b.textContent = texto;
  b.addEventListener('click', ao);
  return b;
}

function desenharSugestoes() {
  const area = areaAtual();
  const verbos = cv.idioma === 'en' ? area.verbosEn : area.verbos;
  $('verbos').replaceChildren(...verbos.map((v) => ficha(v, () => inserirVerbo(v))));
  $('exemplo-area').textContent = `“${area.exemplo}”`;
  $('area-hab').textContent = area.nome.toLowerCase();
  const ja = new Set(listaHabilidades(cv.habilidades).map((h) => h.toLowerCase()));
  $('sugestoes-hab').replaceChildren(
    ...area.habilidades.filter((h) => !ja.has(h.toLowerCase())).map((h) => ficha(`+ ${h}`, () => adicionarHabilidade(h))),
  );
}

function inserirVerbo(verbo: string) {
  const alvo = ultimaDescricao && document.contains(ultimaDescricao) ? ultimaDescricao : form.querySelector<HTMLTextAreaElement>('[data-lista="experiencias"] textarea');
  if (!alvo) {
    navigator.clipboard?.writeText(verbo).then(() => avisar(`“${verbo}” copiado.`), () => {});
    return;
  }
  const texto = alvo.value.replace(/\s+$/, '');
  alvo.value = (texto ? `${texto}\n` : '') + `${verbo} `;
  alvo.dispatchEvent(new Event('input', { bubbles: true }));
  alvo.focus();
  alvo.setSelectionRange(alvo.value.length, alvo.value.length);
  alvo.scrollIntoView({ block: 'nearest' });
}

function adicionarHabilidade(h: string) {
  const campo = form.querySelector<HTMLTextAreaElement>('[data-campo="habilidades"]')!;
  const atual = campo.value.replace(/[\s,;]+$/, '');
  campo.value = atual ? `${atual}, ${h}` : h;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  desenharSugestoes();
}

$('area').addEventListener('change', desenharSugestoes);
form.querySelector('[data-campo="habilidades"]')?.addEventListener('blur', desenharSugestoes);

// ---------- Lista de currículos e menu ----------

$<HTMLSelectElement>('lista-cv').addEventListener('change', (e) => {
  banco.selecionar((e.target as HTMLSelectElement).value);
  cv = banco.atual();
  desenharTudo();
});

const menu = $<HTMLDetailsElement>('menu-cv');
document.addEventListener('click', (e) => {
  if (menu.open && !menu.contains(e.target as Node)) menu.open = false;
});
menu.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    menu.open = false;
    menu.querySelector('summary')?.focus();
  }
});

menu.querySelectorAll<HTMLButtonElement>('[data-acao]').forEach((b) =>
  b.addEventListener('click', () => {
    menu.open = false;
    const acao = b.dataset.acao;
    if (acao === 'novo') {
      const novo = curriculoVazio();
      banco.adicionar(novo);
      cv = novo;
      desenharTudo();
      avisar('Currículo em branco criado. O anterior continua salvo na lista.');
    } else if (acao === 'duplicar') {
      cv = banco.duplicar(cv, { apelido: `${cv.apelido} (cópia)` });
      desenharTudo();
      avisar('Cópia criada.');
    } else if (acao === 'ingles') {
      cv = banco.duplicar(cv, { apelido: `${cv.apelido} (inglês)`, idioma: 'en' });
      desenharTudo();
      avisar('Versão em inglês criada. Agora traduza os textos.');
    } else if (acao === 'renomear') {
      const nome = prompt('Nome deste currículo na sua lista:', cv.apelido);
      if (nome?.trim()) {
        cv.apelido = nome.trim();
        desenharListaCurriculos();
        mudou();
      }
    } else if (acao === 'exportar') {
      modPdf().then(({ nomeArquivo }) => baixarBlob(banco.exportarJson(cv), nomeArquivo(cv).replace(/\.pdf$/, '.json')));
    } else if (acao === 'importar') {
      $<HTMLInputElement>('arquivo-backup').click();
    } else if (acao === 'apagar') {
      if (!confirm(`Apagar "${cv.apelido}"? Isso não pode ser desfeito.`)) return;
      banco.remover(cv.id);
      cv = banco.atual();
      desenharTudo();
      avisar('Currículo apagado.');
    }
  }),
);

$<HTMLInputElement>('arquivo-backup').addEventListener('change', async (e) => {
  const input = e.target as HTMLInputElement;
  const arq = input.files?.[0];
  input.value = '';
  if (!arq) return;
  try {
    const novo = banco.importarJson(await arq.text());
    banco.adicionar(novo);
    cv = novo;
    desenharTudo();
    avisar('Backup aberto.');
  } catch (erro) {
    avisar(erro instanceof Error ? erro.message : 'Não foi possível abrir esse arquivo.');
  }
});

// ---------- Início ----------

banco.carregar();
cv = banco.atual();

// ?exemplo=primeiro-emprego carrega um exemplo das páginas de modelo.
const parametro = new URLSearchParams(location.search).get('exemplo');
const veioDeExemplo = Boolean(parametro && parametro in exemplos);
if (parametro && parametro in exemplos) {
  const ex = { ...structuredClone(exemplos[parametro]), id: novoId(), atualizadoEm: Date.now() };
  if (banco.vazio(cv)) banco.remover(cv.id);
  banco.adicionar(ex);
  cv = banco.atual();
  history.replaceState(null, '', location.pathname);
  registrarUso(`curriculo-exemplo-${parametro}`);
  requestAnimationFrame(() => avisar('Exemplo carregado. Troque os dados pelos seus.'));
}

desenharTudo();
if (!veioDeExemplo && !banco.vazio(cv)) $('status-salvo').textContent = 'Seu currículo foi recuperado deste navegador.';

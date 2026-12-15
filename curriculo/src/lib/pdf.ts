/**
 * Monta o PDF do currículo com o pdf-lib. O texto é escrito como texto de verdade
 * (com as fontes embutidas), numa coluna só e na ordem de leitura: é isso que os
 * sistemas de triagem (ATS) conseguem ler. A prévia do editor desenha este mesmo PDF.
 */
import { PDFDocument, PDFString, rgb, setCharacterSpacing, type PDFFont, type PDFPage, type RGB } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { cores, listaHabilidades, periodo, textos, topicos, type Curriculo, type ModeloId } from './tipos';

type Familia = 'serif' | 'sans';
type Peso = 'regular' | 'italico' | 'forte';
export type ArquivosFontes = Record<Familia, Record<Peso, Uint8Array | ArrayBuffer>>;

interface Estilo {
  margemX: number;
  margemTopo: number;
  margemBase: number;
  corpo: Familia;
  titulos: Familia;
  tam: number;
  entrelinha: number;
  nomeTam: number;
  nomeCor: 'tinta' | 'acento';
  cargoTam: number;
  alinhamento: 'centro' | 'esquerda';
  secao: 'versalete' | 'cor' | 'regua' | 'margem';
  secaoTam: number;
  espacoSecao: number;
  espacoItem: number;
  datas: 'direita' | 'abaixo';
  /** Largura da coluna de títulos do modelo Executivo. */
  colunaTitulos: number;
}

const estilos: Record<ModeloId, Estilo> = {
  classico: {
    margemX: 56, margemTopo: 52, margemBase: 48, corpo: 'serif', titulos: 'serif', tam: 10.5, entrelinha: 1.38,
    nomeTam: 23, nomeCor: 'tinta', cargoTam: 11.5, alinhamento: 'centro', secao: 'versalete', secaoTam: 9.5,
    espacoSecao: 17, espacoItem: 9, datas: 'direita', colunaTitulos: 0,
  },
  moderno: {
    margemX: 54, margemTopo: 50, margemBase: 46, corpo: 'sans', titulos: 'sans', tam: 9.75, entrelinha: 1.45,
    nomeTam: 25, nomeCor: 'tinta', cargoTam: 11.5, alinhamento: 'esquerda', secao: 'cor', secaoTam: 11.5,
    espacoSecao: 18, espacoItem: 10, datas: 'abaixo', colunaTitulos: 0,
  },
  compacto: {
    margemX: 40, margemTopo: 36, margemBase: 34, corpo: 'sans', titulos: 'sans', tam: 9, entrelinha: 1.36,
    nomeTam: 19, nomeCor: 'acento', cargoTam: 10, alinhamento: 'esquerda', secao: 'regua', secaoTam: 8.5,
    espacoSecao: 12, espacoItem: 6.5, datas: 'direita', colunaTitulos: 0,
  },
  executivo: {
    margemX: 50, margemTopo: 50, margemBase: 46, corpo: 'sans', titulos: 'serif', tam: 9.5, entrelinha: 1.42,
    nomeTam: 26, nomeCor: 'tinta', cargoTam: 11.5, alinhamento: 'esquerda', secao: 'margem', secaoTam: 8,
    espacoSecao: 16, espacoItem: 9, datas: 'direita', colunaTitulos: 112,
  },
};

const A4: [number, number] = [595.28, 841.89];
const TINTA = rgb(0.105, 0.125, 0.2);
const CINZA = rgb(0.36, 0.39, 0.46);
const REGUA = rgb(0.78, 0.8, 0.85);
const VAZIO = rgb(0.72, 0.74, 0.79);

function hexParaRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

export interface Trecho {
  texto: string;
  fonte: PDFFont;
  cor?: RGB;
  link?: string;
}

/** Pedaço já medido de uma linha. */
export interface Peca extends Trecho {
  largura: number;
}

/** Tira caracteres que as fontes não desenham (controle, emoji) sem mexer em acentos. */
export function limpar(t: string): string {
  return t
    .replace(/\t/g, ' ')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/ {2,}/g, ' ')
    // Número e unidade na mesma linha: "120 ms", "30 %", "8 dias".
    .replace(/(\d) (?=(ms|s|%|h|min|kg|km|mil|dias|anos|meses|horas|pessoas|clientes)\b)/g, '$1\u00a0');
}

/**
 * Quebra trechos com fontes diferentes em linhas de até `largura` pontos.
 * Palavras maiores que a linha inteira são cortadas por caractere.
 */
export function quebrar(trechos: Trecho[], tam: number, largura: number): Peca[][] {
  const linhas: Peca[][] = [[]];
  let usada = 0;
  const medir = (t: string, f: PDFFont) => f.widthOfTextAtSize(t, tam);
  const atual = () => linhas[linhas.length - 1];

  for (const tr of trechos) {
    const partes = limpar(tr.texto).split(/( +)/).filter((p) => p !== '');
    for (const parte of partes) {
      if (/^ +$/.test(parte)) {
        if (atual().length === 0) continue;
        const w = medir(parte, tr.fonte);
        atual().push({ ...tr, texto: parte, largura: w });
        usada += w;
        continue;
      }
      let palavra = parte;
      let w = medir(palavra, tr.fonte);
      if (usada + w > largura && atual().length > 0) {
        // Espaço no fim da linha não conta.
        while (atual().length && /^ +$/.test(atual()[atual().length - 1].texto)) atual().pop();
        linhas.push([]);
        usada = 0;
      }
      while (w > largura) {
        let n = palavra.length - 1;
        while (n > 1 && medir(palavra.slice(0, n), tr.fonte) > largura) n--;
        const pedaco = palavra.slice(0, n);
        atual().push({ ...tr, texto: pedaco, largura: medir(pedaco, tr.fonte) });
        linhas.push([]);
        palavra = palavra.slice(n);
        w = medir(palavra, tr.fonte);
      }
      atual().push({ ...tr, texto: palavra, largura: w });
      usada += w;
    }
  }
  for (const l of linhas) while (l.length && /^ +$/.test(l[l.length - 1].texto)) l.pop();
  const cheias = linhas.filter((l) => l.length > 0);
  return cheias.length ? cheias : [[]];
}

const larguraLinha = (l: Peca[]) => l.reduce((s, p) => s + p.largura, 0);

function urlDe(t: string): string {
  const v = t.trim();
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}
const semProtocolo = (t: string) => t.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
/** Espaços não separáveis mantêm um telefone ou uma habilidade inteiros na mesma linha. */
const inteiro = (t: string) => t.trim().replace(/ /g, ' ');

export interface ResultadoPdf {
  bytes: Uint8Array;
  paginas: number;
}

export async function gerarPdf(cv: Curriculo, arquivos: ArquivosFontes): Promise<ResultadoPdf> {
  const e = estilos[cv.modelo];
  const t = textos[cv.idioma];
  const acento = hexParaRgb(cores.find((c) => c.id === cv.cor)?.hex ?? '#1b2240');
  const corNome = e.nomeCor === 'acento' ? acento : TINTA;

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const cache = new Map<string, PDFFont>();
  const fonte = async (f: Familia, p: Peso) => {
    const k = `${f}-${p}`;
    if (!cache.has(k)) cache.set(k, await doc.embedFont(arquivos[f][p], { subset: true }));
    return cache.get(k)!;
  };
  const corpo = await fonte(e.corpo, 'regular');
  const corpoForte = await fonte(e.corpo, 'forte');
  const corpoItalico = await fonte(e.corpo, 'italico');
  const tituloForte = await fonte(e.titulos, 'forte');
  const tituloRegular = await fonte(e.titulos, 'regular');

  const [W, H] = A4;
  const x0 = e.margemX;
  const larguraTotal = W - 2 * e.margemX;
  // No Executivo o conteúdo das seções fica à direita da coluna de títulos.
  const xc = x0 + e.colunaTitulos;
  const larguraConteudo = larguraTotal - e.colunaTitulos;
  const alturaLinha = (tam: number) => tam * e.entrelinha;
  const lh = alturaLinha(e.tam);
  /** Linha de base de uma linha de texto que começa (no topo) em `topo`. */
  const baseDe = (topo: number, tam: number) => topo - alturaLinha(tam) + (alturaLinha(tam) - tam) / 2 + tam * 0.22;

  let pagina: PDFPage = doc.addPage(A4);
  let y = H - e.margemTopo;

  const garantir = (altura: number) => {
    if (y - altura < e.margemBase) {
      pagina = doc.addPage(A4);
      y = H - e.margemTopo;
    }
  };

  const linkEm = (url: string, x: number, base: number, largura: number, tam: number) => {
    const anot = doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: [x, base - tam * 0.25, x + largura, base + tam * 0.85],
      Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
    });
    pagina.node.addAnnot(doc.context.register(anot));
  };

  const escreverLinha = (linha: Peca[], x: number, base: number, tam: number) => {
    let cx = x;
    for (const p of linha) {
      pagina.drawText(p.texto, { x: cx, y: base, size: tam, font: p.fonte, color: p.cor ?? TINTA });
      if (p.link && p.texto.trim()) linkEm(p.link, cx, base, p.largura, tam);
      cx += p.largura;
    }
  };

  /**
   * Texto com espaçamento entre letras, para títulos em caixa alta. Usa o operador Tc do PDF,
   * assim o título continua sendo uma palavra só para quem extrai o texto.
   */
  const escreverEspacado = (texto: string, f: PDFFont, cor: RGB, x: number, base: number, tam: number, espaco: number) => {
    pagina.pushOperators(setCharacterSpacing(espaco));
    pagina.drawText(texto, { x, y: base, size: tam, font: f, color: cor });
    pagina.pushOperators(setCharacterSpacing(0));
  };

  /** Bloco de texto que pode atravessar páginas. */
  const paragrafo = (trechos: Trecho[], o: { x: number; largura: number; tam: number; alinhar?: 'centro' | 'esquerda' }) => {
    const linhas = quebrar(trechos, o.tam, o.largura);
    const alt = alturaLinha(o.tam);
    for (const l of linhas) {
      garantir(alt);
      const x = o.alinhar === 'centro' ? o.x + (o.largura - larguraLinha(l)) / 2 : o.x;
      escreverLinha(l, x, baseDe(y, o.tam), o.tam);
      y -= alt;
    }
  };

  const marcadores = (itens: string[]) => {
    const recuo = e.tam * 1.1;
    for (const item of itens) {
      const linhas = quebrar([{ texto: item, fonte: corpo }], e.tam, larguraConteudo - recuo);
      linhas.forEach((l, i) => {
        garantir(lh);
        const base = baseDe(y, e.tam);
        if (i === 0) pagina.drawText('•', { x: xc + 1, y: base, size: e.tam, font: corpo, color: CINZA });
        escreverLinha(l, xc + recuo, base, e.tam);
        y -= lh;
      });
      y -= e.tam * 0.14;
    }
  };

  // ---------- Cabeçalho ----------
  const p = cv.pessoal;
  const nome = p.nome.trim();
  const centro = e.alinhamento === 'centro';
  const alinhar = centro ? 'centro' : 'esquerda';
  paragrafo([{ texto: nome || (cv.idioma === 'en' ? 'Your name' : 'Seu nome'), fonte: tituloForte, cor: nome ? corNome : VAZIO }], {
    x: x0, largura: larguraTotal, tam: e.nomeTam, alinhar,
  });
  // Aproxima o cargo do nome: a entrelinha do nome é grande demais pra isso.
  y += alturaLinha(e.nomeTam) - e.nomeTam * 1.18;
  if (p.cargo.trim()) {
    const colorido = e.secao === 'cor' || e.secao === 'margem';
    paragrafo([{ texto: p.cargo, fonte: colorido ? corpoForte : tituloRegular, cor: colorido ? acento : CINZA }], {
      x: x0, largura: larguraTotal, tam: e.cargoTam, alinhar,
    });
  }

  const contatos: Trecho[] = [];
  const contato = (texto: string, link?: string) => {
    if (!texto.trim()) return;
    if (contatos.length) contatos.push({ texto: '  ·  ', fonte: corpo, cor: REGUA });
    contatos.push({ texto: inteiro(texto), fonte: corpo, cor: CINZA, link });
  };
  contato(p.email, p.email.includes('@') ? `mailto:${p.email.trim()}` : undefined);
  contato(p.telefone);
  contato(p.cidade);
  contato(semProtocolo(p.linkedin), p.linkedin.trim() ? urlDe(p.linkedin) : undefined);
  contato(semProtocolo(p.site), p.site.trim() ? urlDe(p.site) : undefined);
  if (contatos.length) {
    y -= 3;
    paragrafo(contatos, { x: x0, largura: larguraTotal, tam: e.tam * 0.95, alinhar });
  }

  if (e.secao === 'margem') {
    y -= 12;
    pagina.drawLine({ start: { x: x0, y }, end: { x: x0 + larguraTotal, y }, thickness: 1.1, color: TINTA });
    y -= 2;
  } else if (e.secao === 'cor') {
    y -= 2;
  }

  // ---------- Seções ----------
  /** Título da seção. `reserva` é a altura do conteúdo que precisa ficar junto dele na página. */
  let fimTituloMargem = Infinity;
  const tituloSecao = (rotulo: string, reserva: number) => {
    // Um título de duas linhas na margem não pode encostar no título seguinte.
    y = Math.min(y, fimTituloMargem);
    fimTituloMargem = Infinity;
    y -= e.espacoSecao;
    const tam = e.secaoTam;
    const caixaAlta = rotulo.toLocaleUpperCase(cv.idioma === 'en' ? 'en' : 'pt-BR');
    if (e.secao === 'margem') {
      // Título na coluna da esquerda, alinhado à primeira linha do conteúdo.
      garantir(reserva);
      const linhas = quebrar([{ texto: caixaAlta, fonte: corpoForte }], tam, e.colunaTitulos - 16);
      let base = baseDe(y, e.tam);
      for (const l of linhas) {
        escreverEspacado(l.map((x) => x.texto).join(''), corpoForte, acento, x0, base, tam, 0.6);
        base -= tam * 1.3;
      }
      fimTituloMargem = y - lh - (linhas.length - 1) * tam * 1.3;
      return;
    }
    if (e.secao === 'versalete') {
      garantir(tam + 13 + reserva);
      const base = y - tam;
      escreverEspacado(caixaAlta, tituloForte, acento, x0, base, tam, 0.9);
      y = base - 5;
      pagina.drawLine({ start: { x: x0, y }, end: { x: x0 + larguraTotal, y }, thickness: 0.6, color: REGUA });
      y -= 7;
      return;
    }
    if (e.secao === 'cor') {
      garantir(tam + 7 + reserva);
      const base = y - tam;
      pagina.drawText(rotulo, { x: x0, y: base, size: tam, font: tituloForte, color: acento });
      y = base - 7;
      return;
    }
    // 'regua': linha fina na cor, título pequeno em caixa alta logo abaixo.
    garantir(tam + 12 + reserva);
    pagina.drawLine({ start: { x: x0, y }, end: { x: x0 + larguraTotal, y }, thickness: 0.8, color: acento });
    const base = y - tam - 5;
    escreverEspacado(caixaAlta, tituloForte, acento, x0, base, tam, 0.6);
    y = base - 6;
  };

  /**
   * Cabeçalho de um item (cargo, empresa, período). Com datas à direita,
   * o título quebra antes de encostar no período.
   */
  const cabecalhoItem = (titulo: string, sub: string, datas: string, reservaExtra: number) => {
    garantir(lh * 2 + reservaExtra);
    if (e.datas === 'direita') {
      const tamDatas = e.tam * 0.95;
      const wDatas = datas ? corpo.widthOfTextAtSize(datas, tamDatas) : 0;
      if (titulo.trim()) {
        const linhas = quebrar([{ texto: titulo, fonte: corpoForte }], e.tam, larguraConteudo - wDatas - (datas ? 12 : 0));
        linhas.forEach((l, i) => {
          const base = baseDe(y, e.tam);
          escreverLinha(l, xc, base, e.tam);
          if (i === 0 && datas) pagina.drawText(datas, { x: xc + larguraConteudo - wDatas, y: base, size: tamDatas, font: corpo, color: CINZA });
          y -= lh;
        });
        if (sub) paragrafo([{ texto: sub, fonte: corpoItalico, cor: CINZA }], { x: xc, largura: larguraConteudo, tam: e.tam });
      } else {
        paragrafo([{ texto: sub, fonte: corpoForte }, ...(datas ? [{ texto: `  ${datas}`, fonte: corpo, cor: CINZA }] : [])], {
          x: xc, largura: larguraConteudo, tam: e.tam,
        });
      }
    } else {
      if (titulo.trim()) paragrafo([{ texto: titulo, fonte: corpoForte }], { x: xc, largura: larguraConteudo, tam: e.tam });
      const partes: Trecho[] = [];
      if (sub) partes.push({ texto: sub, fonte: corpo, cor: CINZA });
      if (datas) {
        if (sub) partes.push({ texto: '  ·  ', fonte: corpo, cor: REGUA });
        partes.push({ texto: inteiro(datas), fonte: corpo, cor: CINZA });
      }
      if (partes.length) paragrafo(partes, { x: xc, largura: larguraConteudo, tam: e.tam });
    }
    y -= 2;
  };

  const juntar = (...v: string[]) => v.map((s) => s.trim()).filter(Boolean).join(', ');
  const lista = (itens: string[], forte = false): Trecho[] =>
    itens.flatMap((h, i) => [
      ...(i ? [{ texto: '  ·  ', fonte: corpo, cor: REGUA }] : []),
      { texto: inteiro(h), fonte: forte ? corpoForte : corpo },
    ]);

  if (cv.resumo.trim()) {
    tituloSecao(t.resumo, lh * 2);
    cv.resumo
      .split(/\n+/)
      .filter((s) => s.trim())
      .forEach((par, i) => {
        if (i) y -= e.tam * 0.35;
        paragrafo([{ texto: par, fonte: corpo }], { x: xc, largura: larguraConteudo, tam: e.tam });
      });
  }

  const exps = cv.experiencias.filter((x) => x.cargo.trim() || x.empresa.trim() || x.descricao.trim());
  if (exps.length) {
    tituloSecao(t.experiencias, lh * 3);
    exps.forEach((x, i) => {
      if (i > 0) y -= e.espacoItem;
      cabecalhoItem(x.cargo, juntar(x.empresa, x.cidade), periodo(x.inicio, x.fim, x.atual, cv.idioma), lh);
      marcadores(topicos(x.descricao));
    });
  }

  const forms = cv.formacao.filter((x) => x.curso.trim() || x.instituicao.trim());
  if (forms.length) {
    tituloSecao(t.formacao, lh * 2);
    forms.forEach((x, i) => {
      if (i > 0) y -= e.espacoItem * 0.7;
      cabecalhoItem(x.curso, x.instituicao, periodo(x.inicio, x.fim, x.atual, cv.idioma, t.cursando), 0);
      marcadores(topicos(x.descricao));
    });
  }

  const cursos = cv.cursos.filter((c) => c.nome.trim());
  if (cursos.length) {
    tituloSecao(t.cursos, lh);
    cursos.forEach((c, i) => {
      if (i) y -= e.tam * 0.2;
      const resto = juntar(c.instituicao, c.ano);
      paragrafo([{ texto: c.nome.trim(), fonte: corpoForte }, ...(resto ? [{ texto: `  ${resto}`, fonte: corpo, cor: CINZA }] : [])], {
        x: xc, largura: larguraConteudo, tam: e.tam,
      });
    });
  }

  const habs = listaHabilidades(cv.habilidades);
  if (habs.length) {
    tituloSecao(t.habilidades, lh);
    paragrafo(lista(habs), { x: xc, largura: larguraConteudo, tam: e.tam });
  }

  const idiomas = cv.idiomas.filter((i) => i.idioma.trim());
  if (idiomas.length) {
    tituloSecao(t.idiomas, lh);
    const trechos: Trecho[] = [];
    idiomas.forEach((i, n) => {
      if (n) trechos.push({ texto: '  ·  ', fonte: corpo, cor: REGUA });
      trechos.push({ texto: inteiro(i.idioma), fonte: corpoForte });
      trechos.push({ texto: ` (${t.niveis[i.nivel]})`, fonte: corpo, cor: CINZA });
    });
    paragrafo(trechos, { x: xc, largura: larguraConteudo, tam: e.tam });
  }

  const extras = topicos(cv.adicionais);
  if (extras.length) {
    tituloSecao(t.adicionais, lh);
    marcadores(extras);
  }

  doc.setTitle(nome ? `${nome} – ${t.tituloDoc}` : t.tituloDoc, { showInWindowTitleBar: true });
  if (nome) doc.setAuthor(nome);
  doc.setLanguage(cv.idioma === 'en' ? 'en' : 'pt-BR');
  doc.setCreator('Canivetin Currículo');
  doc.setProducer('Canivetin Currículo');

  const bytes = await doc.save();
  return { bytes, paginas: doc.getPageCount() };
}

/** Nome do arquivo para download: "curriculo-maria-silva.pdf". */
export function nomeArquivo(cv: Curriculo): string {
  const base = cv.idioma === 'en' ? 'resume' : 'curriculo';
  const slug = cv.pessoal.nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug ? `${base}-${slug}.pdf` : `${base}.pdf`;
}

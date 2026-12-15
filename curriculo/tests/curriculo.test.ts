import { describe, expect, test } from 'vitest';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { gerarPdf, limpar, nomeArquivo, quebrar } from '../src/lib/pdf';
import { comecaComVerbo, revisar } from '../src/lib/pontuacao';
import { exemplos } from '../src/lib/exemplos';
import { curriculoVazio, formatarMesAno, listaHabilidades, normalizar, periodo, topicos, type Curriculo } from '../src/lib/tipos';
import { fontesDoDisco } from './fontes';

const exemplo = (id: string): Curriculo => ({ ...structuredClone(exemplos[id]), id, atualizadoEm: 0 });

describe('textos', () => {
  test('datas em português e inglês', () => {
    expect(formatarMesAno('2024-03', 'pt')).toBe('mar 2024');
    expect(formatarMesAno('2024-03', 'en')).toBe('Mar 2024');
    expect(formatarMesAno('2024', 'pt')).toBe('2024');
    expect(formatarMesAno('', 'pt')).toBe('');
    expect(periodo('2022-02', '', true, 'pt')).toBe('fev 2022 – atual');
    expect(periodo('2022-02', '', true, 'en')).toBe('Feb 2022 – Present');
    expect(periodo('', '2019-12', false, 'pt')).toBe('dez 2019');
  });

  test('tópicos ignoram marcadores digitados e linhas vazias', () => {
    expect(topicos('- Fiz A\n\n• Fiz B\n  * Fiz C  ')).toEqual(['Fiz A', 'Fiz B', 'Fiz C']);
  });

  test('habilidades não quebram dentro de parênteses', () => {
    expect(listaHabilidades('Excel (PROCV, tabela dinâmica), SAP; Power BI\nGit')).toEqual([
      'Excel (PROCV, tabela dinâmica)',
      'SAP',
      'Power BI',
      'Git',
    ]);
  });

  test('normalizar completa backups incompletos', () => {
    const cv = normalizar({ pessoal: { nome: 'Ana' }, modelo: 'inexistente', idiomas: [{ idioma: 'Inglês', nivel: 'x' }] });
    expect(cv.pessoal.nome).toBe('Ana');
    expect(cv.pessoal.email).toBe('');
    expect(cv.modelo).toBe('classico');
    expect(cv.idiomas[0].nivel).toBe('intermediario');
    expect(normalizar(null).experiencias).toHaveLength(1);
  });

  test('nome do arquivo sem acentos', () => {
    const cv = curriculoVazio();
    cv.pessoal.nome = 'João Gonçalves';
    expect(nomeArquivo(cv)).toBe('curriculo-joao-goncalves.pdf');
    cv.idioma = 'en';
    expect(nomeArquivo(cv)).toBe('resume-joao-goncalves.pdf');
  });
});

describe('quebra de linhas', async () => {
  const doc = await PDFDocument.create();
  const f = await doc.embedFont(StandardFonts.Helvetica);

  test('respeita a largura e não deixa espaço sobrando', () => {
    const linhas = quebrar([{ texto: 'uma frase com várias palavras para quebrar em linhas curtas', fonte: f }], 10, 80);
    expect(linhas.length).toBeGreaterThan(2);
    for (const l of linhas) {
      expect(l.reduce((s, p) => s + p.largura, 0)).toBeLessThanOrEqual(80.01);
      expect(l[0].texto.trim()).not.toBe('');
      expect(l[l.length - 1].texto.trim()).not.toBe('');
    }
  });

  test('corta palavra maior que a linha', () => {
    const linhas = quebrar([{ texto: 'a'.repeat(200), fonte: f }], 10, 50);
    expect(linhas.length).toBeGreaterThan(3);
    expect(linhas.map((l) => l.map((p) => p.texto).join('')).join('')).toBe('a'.repeat(200));
  });

  test('limpar tira emoji e tabulação', () => {
    expect(limpar('Vendas 🚀\tok')).toBe('Vendas ok');
  });
});

describe('PDF', () => {
  const fontes = fontesDoDisco();

  test.each(['classico', 'moderno', 'compacto', 'executivo'] as const)('modelo %s gera uma página para o exemplo geral', async (modelo) => {
    const r = await gerarPdf({ ...exemplo('geral'), modelo }, fontes);
    expect(r.paginas).toBe(1);
    const doc = await PDFDocument.load(r.bytes);
    expect(doc.getTitle()).toBe('Mariana Duarte Lopes – Currículo');
    expect(doc.getAuthor()).toBe('Mariana Duarte Lopes');
  });

  test('currículo longo passa para a página seguinte', async () => {
    const cv = exemplo('geral');
    cv.experiencias = Array.from({ length: 12 }, () => structuredClone(cv.experiencias[0]));
    const r = await gerarPdf(cv, fontes);
    expect(r.paginas).toBeGreaterThan(1);
  });

  test('currículo vazio e texto com emoji não quebram', async () => {
    const cv = curriculoVazio();
    expect((await gerarPdf(cv, fontes)).paginas).toBe(1);
    cv.resumo = 'Apaixonado por vendas 🚀🔥 e café ☕';
    expect((await gerarPdf(cv, fontes)).paginas).toBe(1);
  });

  test('título em inglês', async () => {
    const r = await gerarPdf(exemplo('ingles'), fontes);
    const doc = await PDFDocument.load(r.bytes);
    expect(doc.getTitle()).toBe('Pedro Henrique Alves – Resume');
  });
});

describe('revisão', () => {
  test('verbos de ação', () => {
    expect(comecaComVerbo('Reduzi o prazo em 20%', 'pt')).toBe(true);
    expect(comecaComVerbo('Organizei o estoque', 'pt')).toBe(true);
    expect(comecaComVerbo('Responsável pelo caixa', 'pt')).toBe(false);
    expect(comecaComVerbo('Atendimento ao cliente', 'pt')).toBe(false);
    expect(comecaComVerbo('Led the rewrite', 'en')).toBe(true);
    expect(comecaComVerbo('Responsible for sales', 'en')).toBe(false);
  });

  test('exemplo completo tira nota alta e vazio tira nota baixa', () => {
    expect(revisar(exemplo('geral')).nota).toBeGreaterThanOrEqual(90);
    expect(revisar(curriculoVazio()).nota).toBeLessThan(20);
  });

  test('aponta dados pessoais desnecessários', () => {
    const cv = exemplo('geral');
    cv.adicionais = 'Estado civil: casada\nCPF 123';
    expect(revisar(cv).itens.find((i) => i.id === 'dados')?.ok).toBe(false);
  });

  test('mais de uma página com pouca experiência perde ponto', () => {
    const cv = exemplo('primeiro-emprego');
    expect(revisar(cv, 2).itens.find((i) => i.id === 'tamanho')?.ok).toBe(false);
  });
});

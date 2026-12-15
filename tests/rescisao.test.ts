import { describe, expect, it } from 'vitest';
import { calcularRescisao, type EntradaRescisao, type ResultadoRescisao } from '../src/lib/rescisao';
import { calcularINSS, calcularIRRF } from '../src/lib/impostos';
import { mesesComFracao, parseData } from '../src/lib/datas';

const base: EntradaRescisao = {
  salario: 3000,
  admissao: '2022-03-10',
  saida: '2026-12-15',
  motivo: 'sem-justa-causa',
  aviso: 'indenizado',
  feriasVencidas: 0,
  dependentes: 0,
  saldoFgts: 10000,
  adiantamento13: 0,
};

function ok(e: Partial<EntradaRescisao>): ResultadoRescisao {
  const r = calcularRescisao({ ...base, ...e });
  if ('erro' in r) throw new Error(r.erro);
  return r;
}
const valor = (r: ResultadoRescisao, id: string) =>
  [...r.proventos, ...r.descontos].find((l) => l.id === id)?.valor;

describe('impostos', () => {
  it('INSS progressivo', () => {
    expect(calcularINSS(1500)).toBe(112.5);
    expect(calcularINSS(3250)).toBe(278.6);
    expect(calcularINSS(20000)).toBe(calcularINSS(8475.55));
  });
  it('IRRF com a redução da Lei 15.270 (exemplo da Senior)', () => {
    expect(calcularIRRF(5900, { inss: 635.6, dependentes: 0, permitirSimplificado: false })).toBe(345.92);
  });
  it('isento até R$ 5.000', () => {
    expect(calcularIRRF(5000, { inss: calcularINSS(5000), dependentes: 0, permitirSimplificado: true })).toBe(0);
  });
});

describe('datas', () => {
  it('fração de 15 dias conta como mês', () => {
    expect(mesesComFracao(parseData('2026-03-10')!, parseData('2027-01-26')!)).toBe(11);
    expect(mesesComFracao(parseData('2026-03-10')!, parseData('2027-01-23')!)).toBe(10);
  });
  it('rejeita data inexistente', () => {
    expect(parseData('2026-02-30')).toBeNull();
  });
});

describe('rescisão sem justa causa, aviso indenizado', () => {
  const r = ok({});
  it('aviso proporcional: 4 anos dá 42 dias', () => {
    expect(r.info.diasAviso).toBe(42);
    expect(valor(r, 'aviso')).toBe(4200);
  });
  it('verbas', () => {
    expect(valor(r, 'saldo')).toBe(1500);
    expect(valor(r, '13')).toBe(3250); // 12/12 de 2026 + 1/12 da projeção em 2027
    expect(valor(r, 'ferias-prop')).toBe(2750);
    expect(valor(r, 'ferias-prop-terco')).toBe(916.67);
    expect(r.totalProventos).toBe(12616.67);
    expect(valor(r, 'inss')).toBe(391.1);
    expect(valor(r, 'irrf')).toBeUndefined();
    expect(r.liquido).toBe(12225.57);
  });
  it('FGTS com multa de 40%', () => {
    expect(r.fgts.depositoRescisao).toBe(716);
    expect(r.fgts.multa).toBe(4286.4);
    expect(r.fgts.sacavel).toBe(15002.4);
    expect(r.info.seguroDesemprego).toBe(true);
  });
});

describe('pedido de demissão sem cumprir aviso', () => {
  const r = ok({ salario: 2000, admissao: '2025-06-01', saida: '2026-01-20', motivo: 'pedido', aviso: 'nao-cumprido' });
  it('desconta o aviso e não tem multa', () => {
    expect(valor(r, 'aviso')).toBeUndefined();
    expect(valor(r, 'saldo')).toBe(1333.33);
    expect(valor(r, '13')).toBe(166.67);
    expect(valor(r, 'ferias-prop')).toBe(1333.33);
    expect(valor(r, 'aviso-desc')).toBe(2000);
    expect(r.fgts.multa).toBe(0);
    expect(r.fgts.sacavel).toBe(0);
  });
});

describe('acordo', () => {
  const r = ok({ motivo: 'acordo' });
  it('metade do aviso e multa de 20%', () => {
    expect(valor(r, 'aviso')).toBe(2100);
    expect(r.fgts.percentualMulta).toBe(0.2);
    expect(r.info.seguroDesemprego).toBe(false);
  });
});

describe('justa causa', () => {
  const r = ok({ salario: 2500, admissao: '2020-01-01', saida: '2026-05-31', motivo: 'justa-causa', feriasVencidas: 1 });
  it('só saldo e férias vencidas', () => {
    expect(r.proventos.map((l) => l.id)).toEqual(['saldo', 'ferias-venc', 'ferias-venc-terco']);
    expect(valor(r, 'saldo')).toBe(2500);
    expect(valor(r, 'ferias-venc-terco')).toBe(833.33);
  });
});

describe('validação', () => {
  it('saída antes da admissão', () => {
    expect(calcularRescisao({ ...base, saida: '2020-01-01' })).toHaveProperty('erro');
  });
});

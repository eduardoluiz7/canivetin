import { describe, expect, it } from 'vitest';
import { calcularFreela, type EntradaFreela, type ResultadoFreela } from '../src/lib/freela';
import { DAS_MEI_SERVICOS } from '../src/lib/tabelas-2026';

const base: EntradaFreela = {
  rendaDesejada: 6000,
  custosMensais: 500,
  horasPorDia: 8,
  diasPorSemana: 5,
  semanasDeFolga: 6,
  percentualNaoFaturavel: 0.3,
  regime: 'simples',
  aliquota: 0.06,
  reserva: 0.1,
};
const ok = (e: Partial<EntradaFreela>) => calcularFreela({ ...base, ...e }) as ResultadoFreela;

describe('preço de freela', () => {
  it('Simples a 6%', () => {
    const r = ok({});
    // 8 * 5 * 46 * 0,7 / 12 = 107,33 h
    expect(r.horasFaturaveisMes).toBe(107.3);
    // (6000 + 500 + 600) / 0,94 = 7553,19
    expect(r.faturamentoMensal).toBe(7553.19);
    expect(r.valorHora).toBe(70.37);
    expect(r.valorDia).toBe(562.97);
  });
  it('MEI usa o DAS fixo e avisa o limite', () => {
    expect(DAS_MEI_SERVICOS).toBe(86.05);
    const r = ok({ regime: 'mei' });
    expect(r.faturamentoMensal).toBe(7186.05);
    expect(r.passaLimiteMei).toBe(true);
    expect(ok({ regime: 'mei', rendaDesejada: 4000 }).passaLimiteMei).toBe(false);
  });
  it('valida', () => {
    expect(calcularFreela({ ...base, rendaDesejada: 0 })).toHaveProperty('erro');
  });
});

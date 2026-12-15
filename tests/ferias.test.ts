import { describe, expect, it } from 'vitest';
import { calcularDecimo, calcularFerias, type ResultadoDecimo, type ResultadoFerias } from '../src/lib/ferias';
import { calcularSalario } from '../src/lib/salario';

const ferias = (e: Partial<Parameters<typeof calcularFerias>[0]>) => {
  const r = calcularFerias({ salario: 3000, mediaVariaveis: 0, dias: 30, venderDias: false, adiantar13: false, dependentes: 0, ...e });
  if ('erro' in r) throw new Error(r.erro);
  return r as ResultadoFerias;
};

describe('férias', () => {
  it('30 dias com o terço', () => {
    const r = ferias({});
    expect(r.ferias).toBe(3000);
    expect(r.terco).toBe(1000);
    expect(r.inss).toBe(368.6); // INSS sobre 4.000
    expect(r.irrf).toBe(0); // 4.000 está na isenção
    expect(r.liquido).toBe(3631.4);
  });
  it('vendendo 10 dias: abono sem INSS', () => {
    const r = ferias({ dias: 20, venderDias: true });
    expect(r.ferias).toBe(2000);
    expect(r.abono).toBe(1000);
    expect(r.tercoAbono).toBe(333.33);
    expect(r.inss).toBe(215.69); // só sobre 2.666,67
  });
  it('não deixa vender com 30 dias de descanso', () => {
    expect(calcularFerias({ salario: 3000, mediaVariaveis: 0, dias: 30, venderDias: true, adiantar13: false, dependentes: 0 })).toHaveProperty('erro');
  });
  it('adiantamento do 13º sem descontos', () => {
    const r = ferias({ adiantar13: true });
    expect(r.adiantamento13).toBe(1500);
    expect(r.liquido).toBe(5131.4);
  });
});

describe('13º', () => {
  it('ano inteiro, R$ 6.000', () => {
    const r = calcularDecimo({ salario: 6000, mediaVariaveis: 0, meses: 12, dependentes: 0 }) as ResultadoDecimo;
    expect(r.primeiraParcela).toBe(3000);
    expect(r.inss).toBe(641.51);
    expect(r.irrf).toBe(385.1);
    expect(r.segundaParcela).toBe(1973.39);
  });
  it('proporcional', () => {
    const r = calcularDecimo({ salario: 3000, mediaVariaveis: 0, meses: 5, dependentes: 0 }) as ResultadoDecimo;
    expect(r.bruto).toBe(1250);
  });
});

describe('salário líquido', () => {
  it('casos de referência', () => {
    const s = (b: number) => calcularSalario({ bruto: b, dependentes: 0, valeTransporte: false, outrosDescontos: 0 });
    expect(s(3000).liquido).toBe(2751.4);
    expect(s(5000).liquido).toBe(4498.49);
    expect(s(6000).irrf.reducao).toBe(179.75);
    expect(s(6000).liquido).toBe(4973.39);
    expect(s(12000).inss).toBe(988.09);
  });
  it('vale-transporte de 6%', () => {
    expect(calcularSalario({ bruto: 2000, dependentes: 0, valeTransporte: true, outrosDescontos: 0 }).valeTransporte).toBe(120);
  });
});

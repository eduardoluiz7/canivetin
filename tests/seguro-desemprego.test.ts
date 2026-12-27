import { describe, expect, it } from 'vitest';
import { parcelaSeguro, parcelasSeguro } from '../src/lib/seguro-desemprego';

describe('seguro-desemprego 2026', () => {
  it('não paga menos que o salário mínimo', () => {
    expect(parcelaSeguro(1621)).toBe(1621);
  });
  it('aplica 80% na primeira faixa e 50% do excedente na segunda', () => {
    expect(parcelaSeguro(2200)).toBe(1760);
    expect(parcelaSeguro(3222.17)).toBe(2277.74);
  });
  it('para no teto', () => {
    expect(parcelaSeguro(3704)).toBe(2518.65);
    expect(parcelaSeguro(12000)).toBe(2518.65);
  });
  it('conta as parcelas por pedido e tempo', () => {
    expect(parcelasSeguro(1, 11)).toBe(0);
    expect(parcelasSeguro(1, 12)).toBe(4);
    expect(parcelasSeguro(1, 24)).toBe(5);
    expect(parcelasSeguro(2, 9)).toBe(3);
    expect(parcelasSeguro(3, 6)).toBe(3);
    expect(parcelasSeguro(3, 23)).toBe(4);
  });
});

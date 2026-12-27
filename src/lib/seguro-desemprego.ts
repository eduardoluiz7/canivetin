import { arred } from './impostos';
import { SALARIO_MINIMO, SEGURO_DESEMPREGO } from './tabelas-2026';

/** Valor mensal do benefício a partir da média dos três últimos salários. Nunca abaixo do mínimo. */
export function parcelaSeguro(media: number): number {
  const t = SEGURO_DESEMPREGO;
  let v: number;
  if (media <= t.faixa1) v = media * 0.8;
  else if (media <= t.faixa2) v = t.baseFaixa2 + (media - t.faixa1) * 0.5;
  else v = t.teto;
  return arred(Math.max(SALARIO_MINIMO, Math.min(v, t.teto)));
}

/**
 * Número de parcelas (Lei 7.998/1990, art. 4º, § 2º), pelos meses trabalhados nos últimos 36.
 * Zero quando o tempo não dá direito.
 */
export function parcelasSeguro(pedido: 1 | 2 | 3, meses: number): number {
  const minimo = pedido === 1 ? 12 : pedido === 2 ? 9 : 6;
  if (meses < minimo) return 0;
  if (meses >= 24) return 5;
  return meses >= 12 ? 4 : 3;
}

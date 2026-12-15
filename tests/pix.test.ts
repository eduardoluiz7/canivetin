import { describe, expect, it } from 'vitest';
import { crc16, gerarPix, normalizarChave } from '../src/lib/pix';

describe('pix', () => {
  it('reproduz o exemplo do manual do Banco Central', () => {
    const r = gerarPix({
      tipo: 'aleatoria',
      chave: '123e4567-e12b-12d1-a456-426655440000',
      nome: 'Fulano de Tal',
      cidade: 'BRASILIA',
      valor: null,
      descricao: '',
      identificador: '',
    });
    expect(r.ok && r.codigo).toBe(
      '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D',
    );
  });
  it('crc16 conhecido', () => {
    expect(crc16('123456789')).toBe('29B1');
  });
  it('valor, acentos e descrição', () => {
    const r = gerarPix({ tipo: 'email', chave: 'Ana@Exemplo.com', nome: 'Ana Conceição', cidade: 'São Paulo', valor: 10.5, descricao: 'Café', identificador: 'pedido-12' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.codigo).toContain('0115ana@exemplo.com0204Cafe');
    expect(r.codigo).toContain('540510.50');
    expect(r.codigo).toContain('5913Ana Conceicao6009Sao Paulo');
    expect(r.codigo).toContain('62120508pedido12');
    expect(r.codigo.slice(-4)).toBe(crc16(r.codigo.slice(0, -4)));
  });
  it('chaves', () => {
    expect(normalizarChave('celular', '(11) 91234-5678')).toEqual({ chave: '+5511912345678' });
    expect(normalizarChave('cpf-cnpj', '529.982.247-25')).toEqual({ chave: '52998224725' });
    expect(normalizarChave('cpf-cnpj', '111.111.111-11')).toHaveProperty('erro');
    expect(normalizarChave('cpf-cnpj', '11.222.333/0001-81')).toEqual({ chave: '11222333000181' });
  });
});

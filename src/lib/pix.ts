/**
 * Gera o "Pix copia e cola" (BR Code estático) seguindo o Manual de Padrões
 * para Iniciação do Pix do Banco Central: campos EMV no formato ID + tamanho + valor,
 * fechados por um CRC16-CCITT.
 */

export type TipoChave = 'cpf-cnpj' | 'celular' | 'email' | 'aleatoria';

export interface EntradaPix {
  tipo: TipoChave;
  chave: string;
  nome: string;
  cidade: string;
  valor: number | null;
  descricao: string;
  identificador: string;
}

export type ResultadoPix = { ok: true; codigo: string; chave: string } | { ok: false; erro: string; campo: keyof EntradaPix };

const campo = (id: string, valor: string) => id + String(valor.length).padStart(2, '0') + valor;

export function crc16(texto: string): string {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(texto)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Tira acentos e caracteres fora do padrão, que muitos bancos recusam. */
export function limparTexto(t: string, max: number): string {
  return t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 .,\-/@&]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function cpfValido(c: string) {
  if (!/^\d{11}$/.test(c) || /^(\d)\1+$/.test(c)) return false;
  const dig = (n: number) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(c[i]) * (n + 1 - i);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dig(9) === Number(c[9]) && dig(10) === Number(c[10]);
}

function cnpjValido(c: string) {
  if (!/^\d{14}$/.test(c) || /^(\d)\1+$/.test(c)) return false;
  const dig = (n: number) => {
    const pesos = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const s = pesos.reduce((t, p, i) => t + p * Number(c[i]), 0);
    const r = s % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return dig(12) === Number(c[12]) && dig(13) === Number(c[13]);
}

export function normalizarChave(tipo: TipoChave, chave: string): { chave: string } | { erro: string } {
  const bruta = chave.trim();
  switch (tipo) {
    case 'cpf-cnpj': {
      const d = bruta.replace(/\D/g, '');
      if (d.length === 11) return cpfValido(d) ? { chave: d } : { erro: 'Esse CPF não é válido.' };
      if (d.length === 14) return cnpjValido(d) ? { chave: d } : { erro: 'Esse CNPJ não é válido.' };
      return { erro: 'CPF tem 11 dígitos e CNPJ tem 14.' };
    }
    case 'celular': {
      let d = bruta.replace(/\D/g, '');
      if (d.length === 13 && d.startsWith('55')) d = d.slice(2);
      if (d.length !== 10 && d.length !== 11) return { erro: 'Digite o celular com DDD, como (11) 91234-5678.' };
      return { chave: `+55${d}` };
    }
    case 'email': {
      const e = bruta.toLowerCase();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 77 ? { chave: e } : { erro: 'Esse e-mail não parece válido.' };
    }
    case 'aleatoria': {
      const a = bruta.toLowerCase();
      return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(a)
        ? { chave: a }
        : { erro: 'A chave aleatória tem 32 letras e números separados por hífens.' };
    }
  }
}

export function gerarPix(e: EntradaPix): ResultadoPix {
  const n = normalizarChave(e.tipo, e.chave);
  if ('erro' in n) return { ok: false, erro: n.erro, campo: 'chave' };
  const nome = limparTexto(e.nome, 25);
  if (!nome) return { ok: false, erro: 'Digite o nome de quem recebe.', campo: 'nome' };
  const cidade = limparTexto(e.cidade, 15);
  if (!cidade) return { ok: false, erro: 'Digite a cidade de quem recebe.', campo: 'cidade' };
  if (e.valor !== null && !(e.valor > 0 && e.valor < 1e10)) return { ok: false, erro: 'O valor precisa ser maior que zero.', campo: 'valor' };

  const txid = (e.identificador.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').slice(0, 25)) || '***';
  const descricao = limparTexto(e.descricao, 99);

  // A descrição só cabe enquanto o campo 26 inteiro não passar de 99 caracteres.
  const gui = campo('00', 'br.gov.bcb.pix');
  const ch = campo('01', n.chave);
  const espaco = 99 - gui.length - ch.length - 4;
  const desc = descricao && espaco > 0 ? campo('02', descricao.slice(0, espaco)) : '';

  const payload =
    campo('00', '01') +
    campo('26', gui + ch + desc) +
    campo('52', '0000') +
    campo('53', '986') +
    (e.valor !== null ? campo('54', e.valor.toFixed(2)) : '') +
    campo('58', 'BR') +
    campo('59', nome) +
    campo('60', cidade) +
    campo('62', campo('05', txid)) +
    '6304';
  return { ok: true, codigo: payload + crc16(payload), chave: n.chave };
}

export interface Ferramenta {
  slug: string;
  nome: string;
  resumo: string;
  pronta: boolean;
}

export const ferramentas: Ferramenta[] = [
  { slug: 'calculadora-rescisao', nome: 'Rescisão CLT', resumo: 'Quanto você recebe ao sair da empresa, com aviso, férias, 13º e FGTS.', pronta: true },
  { slug: 'calculadora-ferias', nome: 'Férias e 13º', resumo: 'Valor das férias com o terço, venda de dias e parcelas do 13º.', pronta: false },
  { slug: 'salario-liquido', nome: 'Salário líquido', resumo: 'Do bruto ao que cai na conta, com INSS e IR de 2026.', pronta: false },
  { slug: 'gerador-qr-code-pix', nome: 'QR Code Pix', resumo: 'Gere o QR e o copia e cola de uma cobrança Pix.', pronta: false },
  { slug: 'preco-freelancer', nome: 'Preço de freela', resumo: 'Quanto cobrar por hora ou por projeto sem trabalhar no prejuízo.', pronta: false },
];

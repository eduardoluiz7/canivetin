export type Categoria = 'trabalho' | 'pdf' | 'imagem';

export interface Ferramenta {
  slug: string;
  nome: string;
  resumo: string;
  categoria: Categoria;
  pronta: boolean;
  /** Endereço de outro app do Canivetin. Sem ele, a ferramenta fica em /slug neste site. */
  url?: string;
}

export const linkDe = (f: Ferramenta) => f.url ?? `/${f.slug}`;

export const categorias: { id: Categoria; nome: string; descricao: string }[] = [
  { id: 'trabalho', nome: 'Trabalho e dinheiro', descricao: 'Contas da CLT, do freela e do Pix, com as tabelas de 2026, e o seu currículo.' },
  { id: 'pdf', nome: 'PDF', descricao: 'Junte, separe, organize e assine PDFs sem enviar o arquivo pra lugar nenhum.' },
  { id: 'imagem', nome: 'Imagem', descricao: 'Foto pra documento, fotos de iPhone e imagens mais leves.' },
];

export const ferramentas: Ferramenta[] = [
  { slug: 'calculadora-rescisao', nome: 'Rescisão CLT', resumo: 'Quanto você recebe ao sair da empresa, com aviso, férias, 13º e FGTS.', categoria: 'trabalho', pronta: true },
  { slug: 'salario-liquido', nome: 'Salário líquido', resumo: 'Do bruto ao que cai na conta, com INSS e IR de 2026.', categoria: 'trabalho', pronta: true },
  { slug: 'calculadora-ferias', nome: 'Férias e 13º', resumo: 'Valor das férias com o terço, venda de dias e parcelas do 13º.', categoria: 'trabalho', pronta: true },
  { slug: 'preco-freelancer', nome: 'Preço de freela', resumo: 'Quanto cobrar por hora ou por projeto sem trabalhar no prejuízo.', categoria: 'trabalho', pronta: true },
  { slug: 'gerador-curriculo', nome: 'Gerador de currículo', resumo: 'Monte o currículo com prévia ao vivo e baixe em PDF, sem cadastro.', categoria: 'trabalho', pronta: true, url: 'https://curriculo.canivetin.com.br' },
  { slug: 'gerador-qr-code-pix', nome: 'QR Code Pix', resumo: 'Gere o QR e o copia e cola de uma cobrança Pix.', categoria: 'trabalho', pronta: true },

  { slug: 'juntar-pdf', nome: 'Juntar PDF', resumo: 'Vários PDFs num arquivo só, na ordem que você escolher.', categoria: 'pdf', pronta: true },
  { slug: 'dividir-pdf', nome: 'Dividir PDF', resumo: 'Separe páginas ou intervalos em arquivos novos.', categoria: 'pdf', pronta: true },
  { slug: 'organizar-pdf', nome: 'Organizar PDF', resumo: 'Gire, reordene e apague páginas vendo as miniaturas.', categoria: 'pdf', pronta: true },
  { slug: 'assinar-pdf', nome: 'Assinar PDF', resumo: 'Desenhe sua assinatura e coloque onde quiser na página.', categoria: 'pdf', pronta: true },
  { slug: 'imagem-para-pdf', nome: 'Imagens para PDF', resumo: 'Fotos e prints viram um PDF, uma imagem por página.', categoria: 'pdf', pronta: true },
  { slug: 'pdf-para-imagem', nome: 'PDF para imagem', resumo: 'Cada página do PDF vira um JPG ou PNG.', categoria: 'pdf', pronta: true },

  { slug: 'foto-3x4', nome: 'Foto 3x4', resumo: 'Recorte a foto no tamanho certo e monte a folha pra imprimir.', categoria: 'imagem', pronta: true },
  { slug: 'heic-para-jpg', nome: 'HEIC para JPG', resumo: 'Converta fotos de iPhone pra abrir em qualquer lugar.', categoria: 'imagem', pronta: true },
  { slug: 'comprimir-imagem', nome: 'Comprimir imagem', resumo: 'Reduza o peso e o tamanho de fotos antes de enviar.', categoria: 'imagem', pronta: true },
];

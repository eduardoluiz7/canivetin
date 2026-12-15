/**
 * Currículos de exemplo que as páginas de modelo carregam no editor ("Usar este exemplo").
 * As pessoas e empresas são fictícias.
 */
import { curriculoVazio, type Curriculo } from './tipos';

type Exemplo = Omit<Curriculo, 'id' | 'atualizadoEm'>;

const base = (): Exemplo => {
  const { id: _id, atualizadoEm: _a, ...resto } = curriculoVazio();
  return resto;
};

export const exemplos: Record<string, Exemplo> = {
  geral: {
    ...base(),
    apelido: 'Exemplo: analista administrativo',
    modelo: 'classico',
    pessoal: {
      nome: 'Mariana Duarte Lopes',
      cargo: 'Analista administrativo-financeira',
      email: 'mariana.lopes@email.com',
      telefone: '(31) 99876-5432',
      cidade: 'Belo Horizonte, MG',
      linkedin: 'linkedin.com/in/marianadlopes',
      site: '',
    },
    resumo:
      'Analista com 6 anos de experiência em rotinas financeiras de empresas de médio porte: contas a pagar e receber, conciliação bancária e fechamento mensal. Gosto de transformar processos manuais em planilhas e rotinas que qualquer pessoa do time consegue seguir.',
    experiencias: [
      {
        cargo: 'Analista administrativo-financeira',
        empresa: 'Grupo Serra Azul Alimentos',
        cidade: 'Belo Horizonte, MG',
        inicio: '2022-02',
        fim: '',
        atual: true,
        descricao:
          'Reduzi o prazo do fechamento mensal de 8 para 4 dias úteis ao padronizar a conciliação de 12 contas bancárias\nNegociei prazos com 30 fornecedores e diminuí em 18% os pagamentos com juros por atraso\nCriei o painel de fluxo de caixa usado pela diretoria nas reuniões semanais',
      },
      {
        cargo: 'Assistente financeira',
        empresa: 'Contabilidade Horizonte',
        cidade: 'Contagem, MG',
        inicio: '2019-03',
        fim: '2022-01',
        atual: false,
        descricao:
          'Atendi a carteira de 40 clientes pequenos com emissão de notas, boletos e cobrança\nOrganizei o arquivo digital de documentos fiscais, o que acabou com a busca em pastas físicas',
      },
    ],
    formacao: [
      { curso: 'Bacharelado em Administração', instituicao: 'Universidade Federal de Minas Gerais', inicio: '2015-02', fim: '2019-12', atual: false, descricao: '' },
    ],
    habilidades: 'Excel avançado (tabela dinâmica, PROCV, Power Query), Power BI, SAP Business One, Conciliação bancária, Contas a pagar e receber, Fluxo de caixa',
    idiomas: [
      { idioma: 'Inglês', nivel: 'intermediario' },
      { idioma: 'Espanhol', nivel: 'basico' },
    ],
    cursos: [{ nome: 'Power BI para análise financeira', instituicao: 'Fundação Bradesco', ano: '2023' }],
    adicionais: '',
  },

  'primeiro-emprego': {
    ...base(),
    apelido: 'Exemplo: primeiro emprego',
    modelo: 'moderno',
    cor: 'cobalto',
    pessoal: {
      nome: 'Lucas Ferreira Santos',
      cargo: 'Auxiliar administrativo',
      email: 'lucas.fsantos@email.com',
      telefone: '(11) 98765-4321',
      cidade: 'Guarulhos, SP',
      linkedin: '',
      site: '',
    },
    resumo:
      'Concluí o ensino médio em 2025 e busco minha primeira oportunidade na área administrativa. Sou organizado, aprendo rápido e tenho facilidade com computador e atendimento ao público, que pratiquei no trabalho voluntário da escola.',
    experiencias: [],
    formacao: [
      { curso: 'Ensino médio completo', instituicao: 'E.E. Professor Antônio Viana', inicio: '2023-02', fim: '2025-12', atual: false, descricao: 'Representante de turma no último ano' },
      { curso: 'Técnico em Administração', instituicao: 'Etec de Guarulhos', inicio: '2026-02', fim: '', atual: true, descricao: '' },
    ],
    habilidades: 'Pacote Office, Digitação rápida, Atendimento ao público, Organização de arquivos, Trabalho em equipe',
    idiomas: [{ idioma: 'Inglês', nivel: 'basico' }],
    cursos: [
      { nome: 'Excel do básico ao intermediário', instituicao: 'Fundação Bradesco', ano: '2025' },
      { nome: 'Atendimento ao cliente', instituicao: 'Sebrae', ano: '2025' },
    ],
    adicionais:
      'Voluntário na organização da feira de ciências da escola (2024 e 2025): cuidei das inscrições de 60 projetos\nDisponibilidade para começar imediatamente, de segunda a sábado',
  },

  'jovem-aprendiz': {
    ...base(),
    apelido: 'Exemplo: jovem aprendiz',
    modelo: 'moderno',
    cor: 'verde',
    pessoal: {
      nome: 'Ana Beatriz Rocha',
      cargo: 'Jovem aprendiz',
      email: 'anabeatriz.rocha@email.com',
      telefone: '(81) 99654-3210',
      cidade: 'Recife, PE',
      linkedin: '',
      site: '',
    },
    resumo:
      'Tenho 16 anos, estou no 2º ano do ensino médio e procuro uma vaga de jovem aprendiz no turno da tarde. Sou pontual, comunicativa e gosto de aprender coisas novas.',
    experiencias: [],
    formacao: [{ curso: 'Ensino médio', instituicao: 'Escola de Referência Ginásio Pernambucano', inicio: '2025-02', fim: '', atual: true, descricao: 'Estudo pela manhã' }],
    habilidades: 'Word e Excel básico, Redes sociais, Comunicação, Organização',
    idiomas: [],
    cursos: [{ nome: 'Informática básica', instituicao: 'Senac', ano: '2025' }],
    adicionais: 'Ajudo na loja da família aos sábados: atendimento, caixa e reposição\nDisponibilidade no turno da tarde',
  },

  estagio: {
    ...base(),
    apelido: 'Exemplo: estágio',
    modelo: 'compacto',
    cor: 'petroleo',
    pessoal: {
      nome: 'Rafael Moreira Lima',
      cargo: 'Estudante de Engenharia de Produção',
      email: 'rafael.mlima@email.com',
      telefone: '(41) 99123-4567',
      cidade: 'Curitiba, PR',
      linkedin: 'linkedin.com/in/rafaelmlima',
      site: '',
    },
    resumo:
      'Estudante do 6º período de Engenharia de Produção, com interesse em melhoria contínua e análise de dados. Procuro estágio de 6 horas na área de processos ou planejamento da produção.',
    experiencias: [
      {
        cargo: 'Membro da diretoria de projetos',
        empresa: 'Empresa Júnior de Engenharia',
        cidade: 'Curitiba, PR',
        inicio: '2025-03',
        fim: '',
        atual: true,
        descricao:
          'Mapeei o processo de expedição de uma padaria industrial e propus mudanças que cortaram 25 minutos por lote\nApresentei os resultados para o dono da empresa e para a banca da universidade',
      },
    ],
    formacao: [{ curso: 'Engenharia de Produção', instituicao: 'Universidade Tecnológica Federal do Paraná', inicio: '2023-02', fim: '2027-12', atual: false, descricao: 'Previsão de formatura em dezembro de 2027' }],
    habilidades: 'Excel, Python (pandas), Lean, 5S, AutoCAD, Minitab',
    idiomas: [
      { idioma: 'Inglês', nivel: 'avancado' },
    ],
    cursos: [{ nome: 'Lean Six Sigma Yellow Belt', instituicao: 'FM2S', ano: '2025' }],
    adicionais: 'Disponibilidade para estagiar 30 horas por semana',
  },

  ingles: {
    ...base(),
    apelido: 'Example: resume in English',
    idioma: 'en',
    modelo: 'executivo',
    cor: 'tinta',
    pessoal: {
      nome: 'Pedro Henrique Alves',
      cargo: 'Software Engineer',
      email: 'pedro.alves@email.com',
      telefone: '+55 21 99876-1234',
      cidade: 'Rio de Janeiro, Brazil',
      linkedin: 'linkedin.com/in/pedrohalves',
      site: 'github.com/pedrohalves',
    },
    resumo:
      'Software engineer with 5 years of experience building web products in TypeScript and Go. Comfortable working remotely with teams across time zones and owning features from design to production.',
    experiencias: [
      {
        cargo: 'Software Engineer',
        empresa: 'Pagaleve Fintech',
        cidade: 'Rio de Janeiro, Brazil',
        inicio: '2022-05',
        fim: '',
        atual: true,
        descricao:
          'Led the rewrite of the checkout API in Go, cutting p95 latency from 800 ms to 120 ms\nBuilt the internal feature flag service now used by 14 teams\nMentored 3 junior engineers through their first year',
      },
      {
        cargo: 'Frontend Developer',
        empresa: 'Agência Pixel Norte',
        cidade: 'Rio de Janeiro, Brazil',
        inicio: '2020-01',
        fim: '2022-04',
        atual: false,
        descricao: 'Shipped 20+ client websites in React and Next.js\nIntroduced automated visual tests, reducing layout bugs reported by clients by half',
      },
    ],
    formacao: [{ curso: 'B.Sc. in Computer Science', instituicao: 'Universidade Federal do Rio de Janeiro', inicio: '2015-03', fim: '2019-12', atual: false, descricao: '' }],
    habilidades: 'TypeScript, Go, React, Node.js, PostgreSQL, AWS, Docker, CI/CD',
    idiomas: [
      { idioma: 'Portuguese', nivel: 'nativo' },
      { idioma: 'English', nivel: 'fluente' },
    ],
    cursos: [{ nome: 'AWS Certified Developer – Associate', instituicao: 'Amazon Web Services', ano: '2024' }],
    adicionais: '',
  },
};

export type ExemploId = keyof typeof exemplos;

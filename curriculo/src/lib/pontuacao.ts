/**
 * Revisão do currículo: uma lista de verificações com peso, que vira uma nota de 0 a 100.
 * Cada item diz o que falta e como resolver, em vez de só dar a nota.
 */
import { listaHabilidades, topicos, type Curriculo } from './tipos';

export interface ItemRevisao {
  id: string;
  titulo: string;
  ok: boolean;
  /** Fração cumprida, de 0 a 1, para itens que valem pontos parciais. */
  parcial: number;
  peso: number;
  dica: string;
}

export interface Revisao {
  nota: number;
  itens: ItemRevisao[];
}

// Começos fracos: descrevem tarefa, não resultado.
const fracosPt = /^(responsável|responsavel|auxiliava|auxiliar|ajudava|ajudar|fazia|fazer|realizava|realização|atuava|atuação|atividades|tarefas|função|funções|trabalhava|participava)\b/i;
const fracosEn = /^(responsible|duties|tasks|helped|worked on|in charge|assisted)\b/i;

/** Verbo no passado em primeira pessoa (reduzi, criei, organizei) ou no infinitivo/pretérito em inglês. */
export function comecaComVerbo(frase: string, idioma: 'pt' | 'en'): boolean {
  const primeira = frase.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^\p{L}-]/gu, '') ?? '';
  if (!primeira) return false;
  if (idioma === 'en') {
    if (fracosEn.test(frase.trim())) return false;
    return /(ed|led|built|ran|won|cut|grew|made|wrote|drove|set|taught|sold|shipped|brought|began|took|held|met|kept|spoke)$/.test(primeira);
  }
  if (fracosPt.test(frase.trim())) return false;
  // Pretérito perfeito: -ei (criei), -i (atendi, reduzi), -ou (liderou, para quem escreve em 3ª pessoa).
  return /(ei|i|ou|ui|pus|fiz|tive|fui|vendi|conduzi|obtive|mantive)$/.test(primeira) && primeira.length > 2;
}

const temNumero = (t: string) => /\d/.test(t);

const dadosDesnecessarios = /\b(cpf|rg|estado civil|casad[oa]|solteir[oa]|filhos|data de nascimento|nascid[oa] em|religião|\d{1,2} anos de idade)\b/i;

export function revisar(cv: Curriculo, paginas = 1): Revisao {
  const en = cv.idioma === 'en';
  const p = cv.pessoal;
  const itens: ItemRevisao[] = [];
  const add = (id: string, peso: number, titulo: string, parcial: number, dica: string) =>
    itens.push({ id, titulo, peso, parcial: Math.max(0, Math.min(1, parcial)), ok: parcial >= 1, dica });

  // Contato
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email.trim());
  const telOk = p.telefone.replace(/\D/g, '').length >= 10;
  const contato = [p.nome.trim().length > 3, emailOk, telOk].filter(Boolean).length / 3;
  add('contato', 12, 'Nome, e-mail e telefone', contato,
    !p.nome.trim() ? 'Comece pelo seu nome completo.'
      : !emailOk ? 'Coloque um e-mail válido. Prefira um com seu nome, sem apelidos.'
      : !telOk ? 'Coloque um telefone com DDD, de preferência com WhatsApp.'
      : 'Tudo certo com o contato.');

  add('cargo', 6, 'Cargo ou objetivo abaixo do nome', p.cargo.trim() ? 1 : 0,
    p.cargo.trim() ? 'O recrutador já sabe para que vaga você está se apresentando.' : 'Diga em poucas palavras a vaga que você procura, por exemplo "Auxiliar administrativo".');

  // Resumo
  const r = cv.resumo.trim().length;
  add('resumo', 10, 'Resumo de 2 a 4 frases', r >= 120 && r <= 750 ? 1 : r > 750 ? 0.5 : r > 0 ? 0.5 : 0,
    r === 0 ? 'Escreva 2 a 4 frases: quem você é, o que já fez de mais relevante e o que procura.'
      : r < 120 ? 'O resumo está curto. Conte um resultado ou uma habilidade que te diferencia.'
      : r > 750 ? 'O resumo está longo. Recrutadores leem em segundos: corte para até 4 frases.'
      : 'Bom tamanho.');

  // Experiência e tópicos
  const exps = cv.experiencias.filter((x) => x.cargo.trim() || x.empresa.trim());
  const todosTopicos = [...exps.flatMap((x) => topicos(x.descricao)), ...cv.formacao.flatMap((f) => topicos(f.descricao))];
  if (exps.length) {
    const comDatas = exps.filter((x) => x.inicio && (x.fim || x.atual)).length / exps.length;
    const comTopicos = exps.filter((x) => topicos(x.descricao).length >= 2).length / exps.length;
    add('experiencia', 14, 'Experiências com datas e realizações', comDatas * 0.4 + comTopicos * 0.6,
      comTopicos < 1 ? 'Coloque pelo menos 2 realizações em cada experiência, uma por linha.'
        : comDatas < 1 ? 'Falta mês e ano de início ou fim em alguma experiência.'
        : 'Cada experiência tem datas e realizações.');
  } else {
    const temAtividades = cv.cursos.some((c) => c.nome.trim()) || cv.adicionais.trim().length > 0;
    add('experiencia', 14, 'Experiência ou atividades', temAtividades ? 1 : 0,
      temAtividades
        ? 'Sem experiência formal, cursos e atividades (voluntariado, projetos da escola, bicos) mostram iniciativa.'
        : 'Ainda sem emprego? Conte cursos, trabalho voluntário, projetos da escola ou ajuda no negócio da família.');
  }

  if (todosTopicos.length) {
    const verbos = todosTopicos.filter((t) => comecaComVerbo(t, cv.idioma)).length / todosTopicos.length;
    add('verbos', 14, 'Realizações começam com verbo de ação', verbos >= 0.7 ? 1 : verbos / 0.7,
      verbos >= 0.7 ? 'Boa: as frases mostram o que você fez.'
        : en ? 'Start each line with an action verb in the past tense: "Led", "Reduced", "Built".'
        : 'Comece cada linha com um verbo no passado, como "Reduzi", "Organizei", "Atendi". Evite "Responsável por".');
    const numeros = todosTopicos.filter(temNumero).length / todosTopicos.length;
    add('numeros', 14, 'Resultados com números', numeros >= 0.4 ? 1 : numeros / 0.4,
      numeros >= 0.4 ? 'Ótimo: números deixam o resultado concreto.'
        : 'Coloque números onde der: quantos clientes, quanto tempo economizou, qual meta bateu.');
  } else if (exps.length) {
    add('verbos', 14, 'Realizações começam com verbo de ação', 0, 'Escreva o que você fez em cada experiência, uma realização por linha, começando com um verbo.');
    add('numeros', 14, 'Resultados com números', 0, 'Coloque números onde der: quantos clientes, quanto tempo economizou, qual meta bateu.');
  }

  add('formacao', 10, 'Formação', cv.formacao.some((f) => f.curso.trim() && f.instituicao.trim()) ? 1 : 0,
    'Coloque sua formação mais alta, com instituição e ano (ou "cursando").');

  const habs = listaHabilidades(cv.habilidades).length;
  add('habilidades', 10, 'De 5 a 15 habilidades', habs >= 5 && habs <= 15 ? 1 : habs > 15 ? 0.6 : habs / 5,
    habs < 5 ? 'Liste habilidades que aparecem nas vagas que você quer: programas, técnicas, certificações.'
      : habs > 15 ? 'Lista longa demais. Fique com as 10 a 15 mais pedidas nas vagas.'
      : 'Boa lista. Use as mesmas palavras que aparecem nos anúncios de vaga.');

  const anosExperiencia = exps.length >= 3;
  add('tamanho', 6, anosExperiencia ? 'Até 2 páginas' : 'Uma página', paginas <= (anosExperiencia ? 2 : 1) ? 1 : 0,
    paginas <= (anosExperiencia ? 2 : 1) ? 'Tamanho ideal.' : 'Está passando do tamanho ideal. Tente o modelo Compacto ou corte experiências antigas.');

  const textoLivre = [cv.resumo, cv.adicionais, p.cargo].join('\n');
  add('dados', 4, 'Sem dados pessoais desnecessários', dadosDesnecessarios.test(textoLivre) ? 0 : 1,
    dadosDesnecessarios.test(textoLivre)
      ? 'Tire CPF, RG, estado civil, idade e filhos: não são pedidos no currículo e podem levar a discriminação.'
      : 'Nada de CPF, estado civil ou idade. Certo.');

  const total = itens.reduce((s, i) => s + i.peso, 0);
  const pontos = itens.reduce((s, i) => s + i.peso * i.parcial, 0);
  return { nota: Math.round((pontos / total) * 100), itens };
}

/**
 * Triador de adequação de IA: motor de inferência.
 *
 * Sistema baseado em conhecimento: a base de regras é declarativa e fica
 * separada do motor, que a percorre por encadeamento para frente.
 *
 * Três pontos que definem o comportamento:
 *
 * 1. Lógica de três valores. Cada variável pode ser verdadeira, falsa ou
 *    SEM INFORMAÇÃO. Uma condição que depende de algo não respondido não é
 *    nem verdadeira nem falsa: é indeterminada.
 *
 * 2. Prioridade ordenada. As regras são avaliadas na ordem em que aparecem
 *    e a primeira cuja condição for verdadeira define o veredito.
 *
 * 3. O motor não chuta. Se uma condição é indeterminada, ele para ali e
 *    devolve inconclusivo nomeando a informação que falta, em vez de seguir
 *    para a regra seguinte como se a condição fosse falsa.
 *
 * Toda recomendação, qualquer que seja, é entregue a uma pessoa. O sistema
 * apoia a análise inicial; a decisão não é dele.
 */

export type VarId = "Q" | "E" | "P" | "H" | "C" | "A";

/** V = verdadeiro, F = falso, "?" = sem informação. */
export type Tri = "V" | "F" | "?";

export type Facts = Record<VarId, Tri>;

export const VARIAVEIS: VarId[] = ["Q", "E", "P", "H", "C", "A"];

/* ---------- operadores de três valores (lógica de Kleene) ---------- */

export const nao = (a: Tri): Tri => (a === "V" ? "F" : a === "F" ? "V" : "?");

export const e = (...xs: Tri[]): Tri =>
  xs.includes("F") ? "F" : xs.includes("?") ? "?" : "V";

export const ou = (...xs: Tri[]): Tri =>
  xs.includes("V") ? "V" : xs.includes("?") ? "?" : "F";

/* ---------- vereditos ---------- */

export type VerdictId =
  | "nao-automatizar"
  | "deterministica"
  | "conhecimento"
  | "aprendizado"
  | "inconclusivo";

export interface Verdict {
  id: VerdictId;
  numero: number;
  titulo: string;
  descricao: string;
}

export const VERDITOS: Record<VerdictId, Verdict> = {
  "nao-automatizar": {
    id: "nao-automatizar",
    numero: 1,
    titulo: "Não automatizar",
    descricao:
      "O volume não justifica o investimento. É caso de ajuste de processo ou de gestão, não de software.",
  },
  deterministica: {
    id: "deterministica",
    numero: 2,
    titulo: "Automação determinística",
    descricao:
      "A regra já está escrita e é estável. Um script, uma planilha ou um formulário resolvem. Não é caso de IA.",
  },
  conhecimento: {
    id: "conhecimento",
    numero: 3,
    titulo: "Sistema baseado em conhecimento",
    descricao:
      "A regra é enunciável e a decisão afeta pessoas ou precisa ser explicada. Regras declarativas, com raciocínio inspecionável.",
  },
  aprendizado: {
    id: "aprendizado",
    numero: 4,
    titulo: "Aprendizado supervisionado",
    descricao:
      "O padrão não é enunciável à mão e existe histórico com resposta registrada por critério comum. É caso de treinar um modelo.",
  },
  inconclusivo: {
    id: "inconclusivo",
    numero: 5,
    titulo: "Inconclusivo",
    descricao: "O sistema não recomenda nenhuma abordagem. O motivo vem junto.",
  },
};

/* ---------- base de conhecimento ---------- */

export interface Rule {
  id: string;
  se: string;
  entao: string;
  /** Explicação curta da regra, em português. */
  leitura: string;
  avaliar: (f: Facts) => Tri;
  /** Variáveis que a regra consulta, para nomear o que falta. */
  usa: VarId[];
  veredito: VerdictId;
  motivo?: string;
}

export const REGRAS: Rule[] = [
  {
    id: "R1",
    se: "E ∧ P",
    entao: "Inconclusivo: respostas conflitantes",
    leitura:
      "Dizer que a regra já está escrita e, ao mesmo tempo, que o padrão é difícil de escrever à mão é uma contradição. O sistema para e devolve ao solicitante.",
    usa: ["E", "P"],
    avaliar: (f) => e(f.E, f.P),
    veredito: "inconclusivo",
    motivo: "as respostas de E e P se contradizem",
  },
  {
    id: "R2",
    se: "¬Q",
    entao: "Não automatizar",
    leitura:
      "Se a tarefa não é repetitiva nem de volume, nenhum software compensa. É questão de processo.",
    usa: ["Q"],
    avaliar: (f) => nao(f.Q),
    veredito: "nao-automatizar",
  },
  {
    id: "R3",
    se: "E ∧ (C ∨ A)",
    entao: "Sistema baseado em conhecimento",
    leitura:
      "A regra existe por escrito e a decisão afeta pessoas ou precisa ser explicada: representar esse conhecimento em regras inspecionáveis.",
    usa: ["E", "C", "A"],
    avaliar: (f) => e(f.E, ou(f.C, f.A)),
    veredito: "conhecimento",
  },
  {
    id: "R4",
    se: "E",
    entao: "Automação determinística",
    leitura:
      "A regra existe e nada mais pesa. Um script ou uma planilha resolvem, e aqui o veredito é que não é caso de IA.",
    usa: ["E"],
    avaliar: (f) => f.E,
    veredito: "deterministica",
  },
  {
    id: "R5",
    se: "P ∧ H",
    entao: "Aprendizado supervisionado",
    leitura:
      "O padrão não se escreve à mão, mas existe histórico com resposta registrada por critério comum.",
    usa: ["P", "H"],
    avaliar: (f) => e(f.P, f.H),
    veredito: "aprendizado",
  },
  {
    id: "R6",
    se: "P ∧ ¬H",
    entao: "Inconclusivo: faltam dados",
    leitura:
      "O padrão exigiria aprendizado, mas o histórico não sustenta. Instrumentar a coleta antes de iniciar o projeto.",
    usa: ["P", "H"],
    avaliar: (f) => e(f.P, nao(f.H)),
    veredito: "inconclusivo",
    motivo: "o padrão exigiria aprendizado, mas não há histórico que o sustente",
  },
];

/* ---------- traço e resultado ---------- */

export type TraceStatus = "disparou" | "nao-disparou" | "indeterminada" | "nao-alcancada";

export interface TraceStep {
  id: string;
  se: string;
  entao: string;
  status: TraceStatus;
  porque: string;
}

export interface Resultado {
  veredito: Verdict;
  /** Preenchido quando o veredito é inconclusivo. */
  motivo?: string;
  /** Variáveis sem informação, quando elas travaram a inferência. */
  faltando: VarId[];
  trace: TraceStep[];
}

const estado = (f: Facts, vs: VarId[]) => vs.map((v) => `${v} = ${f[v]}`).join(", ");

export function semInformacao(f: Facts): VarId[] {
  return VARIAVEIS.filter((v) => f[v] === "?");
}

export function inferir(f: Facts): Resultado {
  const trace: TraceStep[] = [];
  let veredito: VerdictId | null = null;
  let motivo: string | undefined;
  let faltando: VarId[] = [];

  for (const regra of REGRAS) {
    if (veredito !== null) {
      trace.push({
        id: regra.id,
        se: regra.se,
        entao: regra.entao,
        status: "nao-alcancada",
        porque: "o veredito já havia sido definido",
      });
      continue;
    }

    const valor = regra.avaliar(f);

    if (valor === "V") {
      veredito = regra.veredito;
      motivo = regra.motivo;
      trace.push({
        id: regra.id,
        se: regra.se,
        entao: regra.entao,
        status: "disparou",
        porque: estado(f, regra.usa),
      });
    } else if (valor === "F") {
      trace.push({
        id: regra.id,
        se: regra.se,
        entao: regra.entao,
        status: "nao-disparou",
        porque: estado(f, regra.usa),
      });
    } else {
      // Indeterminada: o motor não segue adiante tratando "?" como falso.
      const ausentes = regra.usa.filter((v) => f[v] === "?");
      faltando = ausentes;
      veredito = "inconclusivo";
      motivo = `não é possível avaliar esta regra sem a resposta de ${ausentes.join(" e ")}`;
      trace.push({
        id: regra.id,
        se: regra.se,
        entao: regra.entao,
        status: "indeterminada",
        porque: estado(f, regra.usa),
      });
    }
  }

  if (veredito === null) {
    veredito = "inconclusivo";
    motivo = "nenhuma regra da base se aplica a estas respostas";
  }

  // Respostas ausentes sempre voltam junto, mesmo quando outra regra decidiu.
  const ausentesTotais = semInformacao(f);
  if (veredito === "inconclusivo" && faltando.length === 0) faltando = ausentesTotais;

  return { veredito: VERDITOS[veredito], motivo, faltando, trace };
}

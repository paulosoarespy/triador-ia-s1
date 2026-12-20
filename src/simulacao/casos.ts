/**
 * Casos da simulação de entrada por texto.
 *
 * São os dois casos apresentados nos slides (dados fictícios). Aqui eles
 * aparecem como um pedido escrito em texto livre, e cada fato vem com o
 * trecho do pedido que o justifica, como um LLM faria a leitura.
 *
 * Nada disso chama um modelo de IA: é um roteiro fixo, escrito à mão.
 */

import type { Facts, Tri, VarId, VerdictId } from "../engine";

export interface FatoSimulado {
  valor: Tri;
  /** Trecho literal da demanda que justifica o valor. null quando o texto não diz. */
  evidencia: string | null;
}

export interface CasoSimulado {
  id: "ouvidoria" | "auxilio";
  titulo: string;
  /** Rótulo do caso nos slides. */
  subtitulo: string;
  demanda: string;
  fatos: Record<VarId, FatoSimulado>;
  vereditoEsperado: VerdictId;
  /** Leitura do resultado, como nos slides. */
  comentario: string;
}

const sim = (evidencia: string): FatoSimulado => ({ valor: "V", evidencia });
const nao = (evidencia: string): FatoSimulado => ({ valor: "F", evidencia });
const semInfo: FatoSimulado = { valor: "?", evidencia: null };

export const CASOS: CasoSimulado[] = [
  {
    id: "ouvidoria",
    titulo: "Chamados da ouvidoria",
    subtitulo: "Informação suficiente",
    demanda:
      "A ouvidoria recebe milhares de chamados por mês e queremos encaminhar cada um ao setor certo automaticamente. " +
      "Não existe norma que diga para qual setor cada chamado vai: depende do assunto, e os pedidos são muito variados. " +
      "Temos anos de chamados já classificados pela equipe, todos seguindo um manual único. " +
      "Um encaminhamento errado atrasa o atendimento do cidadão, e a ouvidoria precisa justificar para onde mandou cada chamado.",
    fatos: {
      Q: sim("recebe milhares de chamados por mês"),
      E: nao("Não existe norma que diga para qual setor cada chamado vai"),
      P: sim("os pedidos são muito variados"),
      H: sim("anos de chamados já classificados pela equipe, todos seguindo um manual único"),
      C: sim("Um encaminhamento errado atrasa o atendimento do cidadão"),
      A: sim("a ouvidoria precisa justificar para onde mandou cada chamado"),
    },
    vereditoEsperado: "aprendizado",
    comentario:
      "Respostas completas e coerentes: sem norma a seguir, padrão variado, histórico rotulado por manual único. " +
      "Recomendação, não autorização. A decisão é do gestor.",
  },
  {
    id: "auxilio",
    titulo: "Auxílio-permanência",
    subtitulo: "Respostas incompletas e conflitantes",
    demanda:
      "A assistência estudantil analisa centenas de pedidos de auxílio-permanência a cada semestre e quer uma IA para ajudar na seleção. " +
      "Os critérios estão no edital. " +
      "Mas na prática cada caso é diferente, e o padrão varia muito entre os casos. " +
      "O auxílio é o que mantém muitos estudantes na universidade.",
    fatos: {
      Q: sim("analisa centenas de pedidos de auxílio-permanência a cada semestre"),
      E: sim("Os critérios estão no edital"),
      P: sim("o padrão varia muito entre os casos"),
      H: semInfo,
      C: sim("O auxílio é o que mantém muitos estudantes na universidade"),
      A: semInfo,
    },
    vereditoEsperado: "inconclusivo",
    comentario:
      "E = existe edital com os critérios. P = padrão varia muito entre os casos. As duas não podem valer juntas. " +
      "Tratamento: desdobrar E em duas perguntas e exigir evidência no lugar da declaração em H.",
  },
];

export function paraFatos(f: Record<VarId, FatoSimulado>): Facts {
  return {
    Q: f.Q.valor,
    E: f.E.valor,
    P: f.P.valor,
    H: f.H.valor,
    C: f.C.valor,
    A: f.A.valor,
  };
}

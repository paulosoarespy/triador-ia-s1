import type { VarId } from "./engine";

export interface Pergunta {
  id: VarId;
  texto: string;
  /** Rótulo curto, usado na base de fatos e na simulação. */
  curto: string;
  ajuda: string;
}

export const PERGUNTAS: Pergunta[] = [
  {
    id: "Q",
    texto: "A tarefa é repetitiva e acontece em alto volume?",
    curto: "Tarefa repetitiva e de alto volume",
    ajuda:
      "Separa demandas que justificam automação das que são pontuais. Algumas dezenas de casos por ano normalmente não compensam.",
  },
  {
    id: "E",
    texto:
      "A regra de decisão já está escrita e é estável, em norma, lei ou procedimento?",
    curto: "Regra escrita e estável",
    ajuda:
      "Indica que o conhecimento pode ser enunciado diretamente, sem precisar ser descoberto em dados.",
  },
  {
    id: "P",
    texto:
      "O padrão varia muito entre os casos e seria difícil escrevê-lo à mão?",
    curto: "Padrão difícil de escrever à mão",
    ajuda:
      "Indica se uma automação fixa daria conta. Atenção: responder verdadeiro aqui e também na pergunta anterior é uma contradição, e o sistema vai apontá-la.",
  },
  {
    id: "H",
    texto:
      "Existe histórico da tarefa, em volume suficiente e com a resposta registrada por um critério comum?",
    curto: "Histórico rotulado e confiável",
    ajuda:
      "São três exigências numa pergunta só: o registro existe, cobre a variedade de casos e foi classificado com o mesmo critério por todo mundo. Se alguma falhar, a resposta é falso. Na dúvida, responda sem informação.",
  },
  {
    id: "C",
    texto:
      "A decisão afeta direito, saúde, acesso a serviço ou dinheiro de pessoas?",
    curto: "Afeta direito, saúde ou dinheiro",
    ajuda: "Eleva a exigência de cuidado e de revisão sobre a recomendação.",
  },
  {
    id: "A",
    texto:
      "Exige-se explicação da decisão a quem é afetado ou a um órgão de controle?",
    curto: "Decisão precisa ser explicada",
    ajuda:
      "Favorece abordagens cujo raciocínio é inspecionável, em que o caminho até a conclusão pode ser mostrado.",
  },
];

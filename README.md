# Triador de adequação de IA

Sistema baseado em conhecimento que diz se uma demanda de automação é caso de IA, de qual tipo, ou de nada disso. Toda recomendação vem com o caminho de regras que levou até ela.

**[Abrir o protótipo](https://paulosoarespy.github.io/triador-ia-s1/)** · **[Slides da apresentação (PDF)](public/slides.pdf)**

Trabalho final de Introdução à Inteligência Artificial, Bacharelado em Inteligência Artificial, UFTM, dezembro de 2026. A proposta era conceitual e não exigia programação; o grupo levou o protótipo para a apresentação e montou os casos ao vivo com a turma.

## Problema e objetivo

Projetos de IA costumam ser abertos sem critério: a decisão sai de reunião, intuição ou indicação de fornecedor, e nada fica registrado. Quem perde é o gestor que aprova, a equipe que executa e o usuário que fica sem o serviço.

Parte dessas demandas se resolve com uma regra fixa ou uma planilha. Outra parte não tem dado para treinar modelo. O triador faz essa separação antes do projeto começar e entrega uma recomendação de adequação, com o raciocínio exposto.

## Entradas e resultados

A entrada são 6 perguntas. Cada uma aceita verdadeiro, falso ou sem informação.

| Fato | Pergunta |
| --- | --- |
| Q | A tarefa é repetitiva e acontece em alto volume? |
| E | A regra de decisão já está escrita e é estável, em norma, lei ou procedimento? |
| P | O padrão varia muito entre os casos e seria difícil escrevê-lo à mão? |
| H | Existe histórico da tarefa, em volume suficiente e com a resposta registrada por um critério comum? |
| C | A decisão afeta direito, saúde, acesso a serviço ou dinheiro de pessoas? |
| A | Exige-se explicação da decisão a quem é afetado ou a um órgão de controle? |

A saída é um de 5 vereditos: não automatizar, automação determinística, sistema baseado em conhecimento, aprendizado supervisionado, ou inconclusivo com o motivo. O veredito sai sempre junto com o traço das regras e vai para avaliação de uma pessoa.

## Abordagem de IA

Sistema baseado em conhecimento. Nada é aprendido de dados: variáveis, regras e ordem foram definidas pelo grupo.

- **Base de conhecimento:** fatos e regras SE/ENTÃO, separados do motor ([`src/engine.ts`](src/engine.ts)). Mudar um critério é mudar uma linha da base.
- **Motor de inferência:** encadeamento para frente, por modus ponens.
- **Três valores:** verdadeiro, falso e sem informação, com os operadores da lógica de Kleene. Uma condição que depende de algo não respondido fica indeterminada.
- **Prioridade ordenada:** a primeira regra que dispara define o veredito.
- **O motor não chuta:** se uma regra fica indeterminada, ele para ali e devolve inconclusivo dizendo o que falta, em vez de tratar a ausência como "falso".

| Regra | Se | Então |
| --- | --- | --- |
| R1 | E ∧ P | Inconclusivo: respostas conflitantes |
| R2 | ¬Q | Não automatizar |
| R3 | E ∧ (C ∨ A) | Sistema baseado em conhecimento |
| R4 | E | Automação determinística |
| R5 | P ∧ H | Aprendizado supervisionado |
| R6 | P ∧ ¬H | Inconclusivo: faltam dados |

## Funcionamento e demonstração

```mermaid
flowchart LR
    A[6 respostas<br/>V, F ou sem informação] --> B[Base de fatos]
    B --> C[Motor percorre<br/>R1 a R6 em ordem]
    C -->|regra dispara| D[Veredito + traço]
    C -->|regra indeterminada| E[Inconclusivo<br/>nomeando o que falta]
    D --> F[Pessoa decide]
    E --> F
```

Os dois casos apresentados (dados fictícios). Na tabela, `?` é sem informação.

| Caso | Q E P H C A | Veredito |
| --- | --- | --- |
| 1 · Chamados da ouvidoria | V F V V V V | Aprendizado supervisionado, por R5 |
| 2 · Auxílio-permanência | V V V ? V ? | Inconclusivo: E e P se contradizem, e faltam H e A |

No caso 2, o edital tem os critérios (E) e ao mesmo tempo "cada caso é diferente" (P). As duas não podem valer juntas. O tratamento proposto é desdobrar E em duas perguntas e exigir evidência no lugar da declaração em H.

Para testar mais um caso no questionário: evasão de alunos, `V F V F V V`, dá inconclusivo por R6 (o padrão pediria aprendizado, mas não há histórico).

## O protótipo

- **Questionário:** as 6 perguntas, uma por tela, e o veredito com as respostas e cada regra avaliada, na ordem.
- **Simulação com LLM:** os dois casos dos slides contados como um pedido em texto livre. Um "LLM" lê o pedido, responde as 6 perguntas citando o trecho que justifica cada resposta, a pessoa confere e corrige, e o motor de regras decide. **É uma simulação**: o texto e a extração são roteiro fixo, nenhum modelo de IA é chamado.

### Teclado (questionário)

| Tecla | Ação |
| --- | --- |
| `V` | verdadeiro |
| `F` | falso |
| `N` | não sei (sem informação) |
| `?` ou `H` | mostra ou esconde o que a pergunta quer dizer |
| `←` ou `backspace` | volta uma pergunta |
| `enter` | no veredito, começa outra triagem |
| `esc` | volta para o início |

Na simulação, `esc` volta para o início e, no veredito, `enter` refaz o caso. No seletor de cada fato, as setas trocam de opção e `espaço` marca.

## Limitações e análise crítica

- **Limitações:** as regras refletem a opinião dos autores, e as entradas são declaradas, não verificadas.
- **Ética:** risco de usar o veredito como justificativa técnica para uma decisão que já estava tomada.
- **Medida:** a saída é indivisível. O veredito sempre aparece com o traço e as respostas que o produziram.
- **Pessoas:** o sistema apoia a análise. A decisão é do gestor.

## Além do escopo: texto livre com LLM

Os slides deixaram texto livre de fora, porque exigiria PLN. A simulação do protótipo mostra como essa parte poderia funcionar sem tirar a decisão das regras: o LLM só transforma o pedido nos 6 fatos, cada um com o trecho que o justifica, e o motor continua decidindo de forma inspecionável.

Uma stack possível para essa versão:

| Camada | Tecnologia | Papel |
| --- | --- | --- |
| Interface | React + Vite (a mesma deste protótipo) | pedido, revisão dos fatos e veredito |
| API | Python + FastAPI | recebe o pedido e orquestra as etapas |
| Extração | LLM com saída estruturada (JSON) | lê o pedido e devolve os 6 fatos com evidência |
| Validação | Pydantic | rejeita resposta fora do formato e evidência que não está no texto |
| Decisão | motor de regras (este, portado para Python) | aplica R1 a R6 e gera o traço |
| Integração | servidor MCP | expõe o triador como ferramenta para outros agentes |
| Qualidade | conjunto de pedidos rotulados (evals) | mede o acerto da extração fato a fato |
| Entrega | Docker + GitHub Actions | empacota, testa e publica |

## Rodar localmente

```bash
npm install
npm run dev     # abre em http://localhost:5173/triador-ia-s1/
npm test        # testes do motor e dos casos (Vitest)
npm run build
```

A interface usa Tailwind CSS e componentes no padrão do [shadcn/ui](https://ui.shadcn.com), montados sobre o [Base UI](https://base-ui.com), que cuida da acessibilidade da barra de progresso e do seletor Verdadeiro, Falso e Não sei. As variantes usam cva e clsx, os ícones são do [Lucide](https://lucide.dev) e a fonte é a Geist. A cor primária é o verde da UFTM, `#007843`. A fonte vai junto no pacote, então funciona sem internet.

```
src/
  engine.ts               base de regras e motor de inferência
  questions.ts            as 6 perguntas e o texto de ajuda de cada uma
  styles.css              Tailwind e as cores do tema
  components/ui/          componentes no padrão do shadcn/ui, sobre o Base UI
  lib/utils.ts            função cn(), usada pelos componentes
  prototipo/
    main.tsx              ponto de entrada
    Moldura.tsx           topo, rodapé e o botão de voltar ao início
    Prototipo.tsx         tela inicial
    Questionario.tsx      as perguntas, uma por tela
    Veredito.tsx          veredito, respostas e regras na ordem
    teclado.ts            regras dos atalhos de teclado
  simulacao/
    casos.ts              os dois casos dos slides, como pedido em texto
    Simulacao.tsx         a simulação com LLM
tests/
  engine.test.ts          lógica de Kleene, R1 a R6 e os casos do trabalho
  casos.test.ts           os casos da simulação batem com os slides
public/
  slides.pdf              os slides apresentados
```

A cada push na `main`, o workflow em `.github/workflows/deploy.yml` roda os testes, gera o build e publica no GitHub Pages.

## Uso de IA no desenvolvimento

IA foi usada no desenvolvimento, da criação do protótipo aos refinamentos da interface com componentes do [shadcn/ui](https://ui.shadcn.com).

## Avaliação

Nota máxima em todos os critérios.

| Critério | Nota |
| --- | --- |
| Problema e objetivos | 4 / 4 |
| Informações, entradas e resultados | 4 / 4 |
| Abordagem de IA | 8 / 8 |
| Demonstração | 6 / 6 |
| Limitações e análise crítica | 3 / 3 |
| Domínio individual | 5 / 5 |
| **Total** | **30 / 30** |

Grupo: Calebe Camilo da Silva Santos, Cristopher Rômulo Marques Pires, Paulo Henrique Soares e Rafael Ângelo dos Santos Botelho. Disciplina ministrada pelo Prof. Camilo Barreto.

## Referências

- RUSSELL, S.; NORVIG, P. *Inteligência artificial*. 3. ed. Rio de Janeiro: Elsevier, 2013.
- GIARRATANO, J.; RILEY, G. *Expert systems: principles and programming*. 4. ed. Boston: Thomson, 2005.
- LUGER, G. *Artificial intelligence*. 6. ed. Boston: Pearson, 2009.
- MITCHELL, T. *Machine learning*. New York: McGraw-Hill, 1997.

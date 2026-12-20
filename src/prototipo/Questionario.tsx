import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { PERGUNTAS } from "../questions";
import { inferir, type Facts, type Tri, type VarId } from "../engine";
import { BarraDoFluxo } from "./Moldura";
import Veredito from "./Veredito";
import { enterEhDoElemento, temModificador } from "./teclado";

const RESPOSTAS: { valor: Tri; rotulo: string; tecla: string }[] = [
  { valor: "V", rotulo: "Verdadeiro", tecla: "V" },
  { valor: "F", rotulo: "Falso", tecla: "F" },
  { valor: "?", rotulo: "Não sei", tecla: "N" },
];

interface Props {
  aoVoltar: () => void;
}

export default function Questionario({ aoVoltar }: Props) {
  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState<Partial<Facts>>({});
  const [ajudaAberta, setAjudaAberta] = useState(false);
  const [terminou, setTerminou] = useState(false);

  const pergunta = PERGUNTAS[indice];

  const recomecar = useCallback(() => {
    setRespostas({});
    setIndice(0);
    setAjudaAberta(false);
    setTerminou(false);
  }, []);

  const responder = useCallback(
    (valor: Tri) => {
      const id = PERGUNTAS[indice].id as VarId;
      setRespostas((anterior) => ({ ...anterior, [id]: valor }));
      setAjudaAberta(false);
      if (indice === PERGUNTAS.length - 1) setTerminou(true);
      else setIndice(indice + 1);
    },
    [indice],
  );

  const voltar = useCallback(() => {
    if (indice === 0) return;
    setAjudaAberta(false);
    setIndice(indice - 1);
  }, [indice]);

  const resultado = useMemo(
    () => (terminou ? inferir(respostas as Facts) : null),
    [terminou, respostas],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [terminou]);

  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      const k = e.key.toLowerCase();
      if (e.key === "Escape") {
        e.preventDefault();
        aoVoltar();
        return;
      }
      if (temModificador(e)) return;
      if (terminou) {
        if (e.key === "Enter" && !enterEhDoElemento(e)) {
          e.preventDefault();
          recomecar();
        }
        return;
      }
      if (e.key === "?" || k === "h") setAjudaAberta((a) => !a);
      else if (k === "v") responder("V");
      else if (k === "f") responder("F");
      else if (k === "n") responder("?");
      else if (k === "arrowleft" || k === "backspace") voltar();
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [responder, voltar, terminou, recomecar, aoVoltar]);

  if (terminou && resultado) {
    return (
      <>
        <BarraDoFluxo aoVoltar={aoVoltar} larga />
        <Veredito
          facts={respostas as Facts}
          resultado={resultado}
          aoRecomecar={recomecar}
          aoVoltar={aoVoltar}
        />
      </>
    );
  }

  const escolhida = respostas[pergunta.id];

  return (
    <>
      <BarraDoFluxo aoVoltar={aoVoltar} />
      <section className="mx-auto max-w-2xl" aria-labelledby="pergunta">
        <p className="text-sm text-muted-foreground">
          Pergunta {indice + 1} de {PERGUNTAS.length}
        </p>
        <Progress
          className="mt-2"
          value={((indice + 1) / PERGUNTAS.length) * 100}
          aria-label="Progresso do questionário"
        />

        <h1
          id="pergunta"
          className="mt-10 text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
        >
          {pergunta.texto}
        </h1>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {RESPOSTAS.map((r) => (
            <Button
              key={r.valor}
              variant="outline"
              size="lg"
              aria-pressed={escolhida === r.valor}
              className={cn(
                "h-12 justify-between text-base",
                escolhida === r.valor &&
                  "border-primary bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary",
              )}
              onClick={() => responder(r.valor)}
            >
              {r.rotulo}
              <Kbd className="max-sm:hidden">{r.tecla}</Kbd>
            </Button>
          ))}
        </div>

        <div className="mt-6">
          <Button
            variant="link"
            className="h-auto px-0 text-muted-foreground hover:text-foreground"
            aria-expanded={ajudaAberta}
            aria-controls="ajuda"
            onClick={() => setAjudaAberta((a) => !a)}
          >
            O que essa pergunta quer dizer?
            <Kbd className="max-sm:hidden">?</Kbd>
          </Button>
          {ajudaAberta && (
            <p id="ajuda" className="mt-3 rounded-lg bg-muted p-4 text-sm leading-relaxed">
              {pergunta.ajuda}
            </p>
          )}
        </div>

        <div className="mt-10 border-t pt-4">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2.5"
            onClick={voltar}
            disabled={indice === 0}
          >
            Pergunta anterior
            <Kbd className="max-sm:hidden">←</Kbd>
          </Button>
        </div>
      </section>
    </>
  );
}

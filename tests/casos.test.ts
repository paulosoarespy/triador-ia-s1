import { describe, expect, it } from "vitest";
import { inferir, VARIAVEIS } from "../src/engine";
import { CASOS, paraFatos } from "../src/simulacao/casos";
import { fatos } from "./fatos";

const caso = (id: string) => {
  const c = CASOS.find((x) => x.id === id);
  if (!c) throw new Error(`caso ${id} não existe`);
  return c;
};

describe("casos da simulação", () => {
  it("casos batem com os slides", () => {
    expect(CASOS.map((c) => c.id)).toEqual(["ouvidoria", "auxilio"]);

    expect(paraFatos(caso("ouvidoria").fatos)).toEqual(fatos("VFVVVV"));
    expect(inferir(paraFatos(caso("ouvidoria").fatos)).veredito.id).toBe("aprendizado");

    expect(paraFatos(caso("auxilio").fatos)).toEqual(fatos("VVVNVN"));
    const r = inferir(paraFatos(caso("auxilio").fatos));
    expect(r.veredito.id).toBe("inconclusivo");
    expect(r.faltando).toEqual(["H", "A"]);

    for (const c of CASOS) {
      expect(inferir(paraFatos(c.fatos)).veredito.id).toBe(c.vereditoEsperado);
    }
  });

  it("evidência é trecho literal da demanda", () => {
    for (const c of CASOS) {
      for (const v of VARIAVEIS) {
        const f = c.fatos[v];
        if (f.valor === "?") {
          expect(f.evidencia, `${c.id}.${v}`).toBeNull();
        } else {
          expect(f.evidencia, `${c.id}.${v}`).toBeTruthy();
          expect(c.demanda.includes(f.evidencia!), `${c.id}.${v}`).toBe(true);
        }
      }
    }
  });

  it("correção manda: H falso na ouvidoria dá inconclusivo por R6", () => {
    const corrigido = { ...caso("ouvidoria").fatos, H: { valor: "F" as const, evidencia: null } };
    const r = inferir(paraFatos(corrigido));
    expect(r.veredito.id).toBe("inconclusivo");
    expect(r.trace.find((s) => s.id === "R6")?.status).toBe("disparou");
  });
});

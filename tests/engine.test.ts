import { describe, expect, it } from "vitest";
import { e, inferir, nao, ou, REGRAS, type Tri } from "../src/engine";
import { fatos } from "./fatos";

const status = (seq: string, regra: string) =>
  inferir(fatos(seq)).trace.find((s) => s.id === regra)?.status;

describe("kleene", () => {
  const T: Tri[] = ["V", "F", "?"];

  it("e: tabela verdade", () => {
    const esperado: Record<string, Tri> = {
      VV: "V", VF: "F", "V?": "?",
      FV: "F", FF: "F", "F?": "F",
      "?V": "?", "?F": "F", "??": "?",
    };
    for (const a of T) for (const b of T) expect(e(a, b)).toBe(esperado[a + b]);
  });

  it("ou: tabela verdade", () => {
    const esperado: Record<string, Tri> = {
      VV: "V", VF: "V", "V?": "V",
      FV: "V", FF: "F", "F?": "?",
      "?V": "V", "?F": "?", "??": "?",
    };
    for (const a of T) for (const b of T) expect(ou(a, b)).toBe(esperado[a + b]);
  });

  it("nao: tabela verdade", () => {
    expect(nao("V")).toBe("F");
    expect(nao("F")).toBe("V");
    expect(nao("?")).toBe("?");
  });
});

describe("casos do trabalho", () => {
  it("caso 1 ouvidoria: aprendizado supervisionado por R5", () => {
    const r = inferir(fatos("VFVVVV"));
    expect(r.veredito.id).toBe("aprendizado");
    expect(status("VFVVVV", "R5")).toBe("disparou");
    expect(status("VFVVVV", "R6")).toBe("nao-alcancada");
  });

  it("caso 2 auxílio: inconclusivo por R1, faltam H e A", () => {
    const r = inferir(fatos("VVVNVN"));
    expect(r.veredito.id).toBe("inconclusivo");
    expect(status("VVVNVN", "R1")).toBe("disparou");
    expect(r.motivo).toContain("se contradizem");
    expect(r.faltando).toEqual(["H", "A"]);
  });

  it("caso extra evasão: inconclusivo por R6", () => {
    const r = inferir(fatos("VFVFVV"));
    expect(r.veredito.id).toBe("inconclusivo");
    expect(status("VFVFVV", "R6")).toBe("disparou");
  });
});

describe("uma entrada por regra", () => {
  const casos: [string, string, string][] = [
    ["R1", "VVVVVV", "inconclusivo"],
    ["R2", "FFFFFF", "nao-automatizar"],
    ["R3", "VVFFVF", "conhecimento"],
    ["R4", "VVFFFF", "deterministica"],
    ["R5", "VFVVFF", "aprendizado"],
    ["R6", "VFVFFF", "inconclusivo"],
  ];
  for (const [regra, seq, veredito] of casos) {
    it(`${regra} dispara com ${seq}`, () => {
      expect(inferir(fatos(seq)).veredito.id).toBe(veredito);
      expect(status(seq, regra)).toBe("disparou");
    });
  }
});

describe("comportamento do motor", () => {
  it("não chuta: Q sem informação trava em R2", () => {
    const r = inferir(fatos("NFVVVV"));
    expect(r.veredito.id).toBe("inconclusivo");
    expect(status("NFVVVV", "R2")).toBe("indeterminada");
    expect(r.faltando).toEqual(["Q"]);
    for (const id of ["R3", "R4", "R5", "R6"]) expect(status("NFVVVV", id)).toBe("nao-alcancada");
  });

  it("nenhuma regra se aplica", () => {
    const r = inferir(fatos("VFFFFF"));
    expect(r.veredito.id).toBe("inconclusivo");
    expect(r.motivo).toContain("nenhuma regra");
  });

  it("o traço sempre cobre as 6 regras", () => {
    for (const seq of ["VFVVVV", "VVVNVN", "FFFFFF", "NNNNNN", "VFFFFF"]) {
      expect(inferir(fatos(seq)).trace).toHaveLength(REGRAS.length);
      expect(REGRAS).toHaveLength(6);
    }
  });
});

import { VARIAVEIS, type Facts, type Tri } from "../src/engine";

/** Monta os fatos na ordem Q, E, P, H, C, A. "N" vira "?" (sem informação). */
export function fatos(seq: string): Facts {
  const valores = seq.split("").map((c) => (c === "N" ? "?" : c)) as Tri[];
  return Object.fromEntries(VARIAVEIS.map((v, i) => [v, valores[i]])) as Facts;
}

/** Enter sobre um botão ou link focado é desse elemento: o atalho global não deve agir. */
export function enterEhDoElemento(e: KeyboardEvent): boolean {
  const alvo = e.target as HTMLElement | null;
  return Boolean(alvo?.closest?.("button, a"));
}

/** Atalhos de uma letra só valem sem ctrl, cmd ou alt (ctrl+F é busca do navegador). */
export function temModificador(e: KeyboardEvent): boolean {
  return e.ctrlKey || e.metaKey || e.altKey;
}

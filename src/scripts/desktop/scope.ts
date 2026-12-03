/**
 * Cycle de vie des scripts d'interface. Une page peut afficher plusieurs fenêtres, ajoutées et
 * retirées sans rechargement : chaque script s'enregistre une fois (`onScopeLoad`) et se lance sur
 * chaque racine montée (une fenêtre, le bureau). Le nettoyage renvoyé est appelé au démontage.
 *
 * `setup` cherche ses éléments dans `root` (jamais dans tout le document) et doit vérifier qu'ils
 * existent : il est lancé sur toutes les racines.
 */
import { REDUCED_MOTION } from '@/scripts/motion/reduced-motion';

type Cleanup = () => void;

export interface ScopeContext {
  root: HTMLElement;
  reducedMotion: boolean;
}

type Setup = (context: ScopeContext) => Cleanup | void;

const reducedMotion = REDUCED_MOTION;
const setups: Setup[] = [];
const mounted = new Map<HTMLElement, Map<Setup, Cleanup | undefined>>();

function run(root: HTMLElement, setup: Setup): void {
  const done = mounted.get(root);
  if (!done || done.has(setup)) return;
  done.set(setup, setup({ root, reducedMotion: reducedMotion.matches }) ?? undefined);
}

export function onScopeLoad(setup: Setup): void {
  setups.push(setup);
  for (const root of mounted.keys()) run(root, setup);
}

export function mountScope(root: HTMLElement): void {
  if (!mounted.has(root)) mounted.set(root, new Map());
  for (const setup of setups) run(root, setup);
}

export function unmountScope(root: HTMLElement): void {
  mounted.get(root)?.forEach((cleanup) => cleanup?.());
  mounted.delete(root);
}

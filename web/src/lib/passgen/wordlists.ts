import type { PassgenLanguage } from "./types";

const loaders: Record<PassgenLanguage, () => Promise<string[]>> = {
  en: () => import("./wordlists/en.json").then((m) => m.default),
  af: () => import("./wordlists/af.json").then((m) => m.default),
  es: () => import("./wordlists/es.json").then((m) => m.default),
  de: () => import("./wordlists/de.json").then((m) => m.default),
  fr: () => import("./wordlists/fr.json").then((m) => m.default),
  it: () => import("./wordlists/it.json").then((m) => m.default),
  pt: () => import("./wordlists/pt.json").then((m) => m.default),
  nl: () => import("./wordlists/nl.json").then((m) => m.default),
  sv: () => import("./wordlists/sv.json").then((m) => m.default),
};

const cache = new Map<PassgenLanguage, string[]>();

export async function loadWordlist(lang: PassgenLanguage): Promise<string[]> {
  const hit = cache.get(lang);
  if (hit) return hit;
  const words = await loaders[lang]();
  cache.set(lang, words);
  return words;
}

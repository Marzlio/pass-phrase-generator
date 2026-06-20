import { zxcvbn, zxcvbnOptions } from "@zxcvbn-ts/core";
import * as common from "@zxcvbn-ts/language-common";
import * as en from "@zxcvbn-ts/language-en";

let configured = false;

function ensureZxcvbn() {
  if (configured) return;
  zxcvbnOptions.setOptions({
    translations: en.translations,
    graphs: common.adjacencyGraphs,
    dictionary: {
      ...common.dictionary,
      ...en.dictionary,
    },
  });
  configured = true;
}

export function entropyBits(password: string): number {
  ensureZxcvbn();
  const result = zxcvbn(password);
  return result.guessesLog10 * Math.log2(10);
}

export function meetsComplexity(password: string): boolean {
  ensureZxcvbn();
  const result = zxcvbn(password);
  return result.guessesLog10 >= 8 && password.length >= 15;
}

export function strengthLabel(entropy: number): string {
  if (entropy < 30) return "Weak";
  if (entropy < 45) return "Moderate";
  if (entropy < 60) return "Strong";
  return "Excellent";
}

export function strengthTone(entropy: number): "weak" | "moderate" | "strong" | "excellent" {
  if (entropy < 30) return "weak";
  if (entropy < 45) return "moderate";
  if (entropy < 60) return "strong";
  return "excellent";
}

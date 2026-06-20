import { loadWordlist } from "./wordlists";
import { meetsComplexity, entropyBits, strengthLabel } from "./strength";
import type { GeneratedPassphrase, PassgenOptions } from "./types";

const SPECIAL_CHARS = "!@#$%^&*()";
const MAX_LENGTH = 72;
const MAX_CUSTOM_WORD_LENGTH = 15;
const MAX_CUSTOM_NUMBER_LENGTH = 4;
const MAX_COMPLEXITY_ATTEMPTS = 50;

function randomUint32(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0]!;
}

function randomInt(max: number): number {
  if (max <= 0) throw new Error("randomInt: max must be positive");
  // Rejection sampling avoids modulo bias.
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  let n = randomUint32();
  while (n >= limit) {
    n = randomUint32();
  }
  return n % max;
}

function secureChoice<T>(items: T[]): T {
  return items[randomInt(items.length)]!;
}

function secureSample<T>(items: T[], count: number): T[] {
  const pool = [...items];
  const picked: T[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = randomInt(pool.length);
    picked.push(pool[idx]!);
    pool.splice(idx, 1);
  }
  return picked;
}

function validNumber(token: string | null): string | null {
  const trimmed = token?.trim();
  return trimmed && /^\d+$/.test(trimmed) ? trimmed : null;
}

function validSpecial(token: string | null): string | null {
  const trimmed = token?.trim();
  return trimmed && SPECIAL_CHARS.includes(trimmed) ? trimmed : null;
}

function delimiter(opts: PassgenOptions): string {
  return opts.includeSpaces ? " " : "";
}

function insertRandom(parts: string[], token: string) {
  parts.splice(randomInt(parts.length + 1), 0, token);
}

function buildPassphrase(opts: PassgenOptions, wordlist: string[]): string {
  const parts =
    opts.words <= wordlist.length
      ? secureSample(wordlist, opts.words)
      : Array.from({ length: opts.words }, () => secureChoice(wordlist));

  if (opts.customWord) {
    const custom = opts.customWord.trim().slice(0, MAX_CUSTOM_WORD_LENGTH);
    parts[randomInt(parts.length)] = custom;
  }

  const capIdx = randomInt(parts.length);
  parts[capIdx] = parts[capIdx]!.charAt(0).toUpperCase() + parts[capIdx]!.slice(1);

  if (opts.includeNumber || opts.enforceComplexity) {
    let number: string;
    const custom = opts.numberMode === "Custom" ? validNumber(opts.customNumber) : null;
    if (custom) {
      number = custom;
    } else {
      const digitLen = secureChoice([1, 2, 3, 4]);
      const min = 10 ** (digitLen - 1);
      const max = 10 ** digitLen;
      number = String(min + randomInt(max - min));
    }
    insertRandom(parts, number);
  }

  if (opts.includeSpecial || opts.enforceComplexity) {
    const custom =
      opts.specialMode === "Custom" ? validSpecial(opts.customSpecial) : null;
    insertRandom(parts, custom ?? secureChoice([...SPECIAL_CHARS]));
  }

  let candidate = parts.join(delimiter(opts));

  if (!opts.includeSpaces) {
    const tokens = candidate.split(/\s+/).filter(Boolean);
    for (let i = tokens.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [tokens[i], tokens[j]] = [tokens[j]!, tokens[i]!];
    }
    candidate = tokens.join("");
  }

  if (candidate.length > MAX_LENGTH) {
    throw new Error(
      `Generated passphrase exceeds ${MAX_LENGTH} characters. Try fewer words or disable extras.`,
    );
  }

  return candidate;
}

export async function generatePassphrase(opts: PassgenOptions): Promise<string> {
  const wordlist = await loadWordlist(opts.lang);

  for (let attempt = 0; attempt < MAX_COMPLEXITY_ATTEMPTS; attempt++) {
    const candidate = buildPassphrase(opts, wordlist);
    if (!opts.enforceComplexity || meetsComplexity(candidate)) {
      return candidate;
    }
  }

  throw new Error("Could not generate a passphrase that meets complexity requirements. Adjust your options.");
}

export async function generatePassphrases(
  opts: PassgenOptions,
  count: number,
): Promise<GeneratedPassphrase[]> {
  const results: GeneratedPassphrase[] = [];
  for (let i = 0; i < count; i++) {
    const text = await generatePassphrase(opts);
    const entropy = entropyBits(text);
    results.push({
      text,
      entropyBits: entropy,
      strengthLabel: strengthLabel(entropy),
    });
  }
  return results;
}

export { MAX_CUSTOM_NUMBER_LENGTH, MAX_CUSTOM_WORD_LENGTH, SPECIAL_CHARS };

export const PASSGEN_LANGUAGES = {
  en: "English",
  af: "Afrikaans",
  es: "Spanish",
  de: "German",
  fr: "French",
  it: "Italian",
  pt: "Portuguese",
  nl: "Dutch",
  sv: "Swedish",
} as const;

export type PassgenLanguage = keyof typeof PASSGEN_LANGUAGES;

export type PassgenOptions = {
  words: number;
  lang: PassgenLanguage;
  includeNumber: boolean;
  numberMode: "Random" | "Custom";
  customNumber: string | null;
  includeSpecial: boolean;
  specialMode: "Random" | "Custom";
  customSpecial: string | null;
  includeSpaces: boolean;
  customWord: string | null;
  enforceComplexity: boolean;
};

export type GeneratedPassphrase = {
  text: string;
  entropyBits: number;
  strengthLabel: string;
};

export const DEFAULT_PASSGEN_OPTIONS: PassgenOptions = {
  words: 2,
  lang: "en",
  includeNumber: true,
  numberMode: "Random",
  customNumber: null,
  includeSpecial: true,
  specialMode: "Random",
  customSpecial: null,
  includeSpaces: true,
  customWord: null,
  enforceComplexity: true,
};

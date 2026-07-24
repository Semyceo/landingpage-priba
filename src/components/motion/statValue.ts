export interface ParsedStatValue {
  /** Valeur d'origine, réaffichée telle quelle en fin d'animation. */
  original: string;
  prefix: string;
  suffix: string;
  target: number;
  decimals: number;
  /** Vrai si le nombre d'origine utilisait un séparateur de milliers (espace). */
  grouped: boolean;
}

const STAT_PATTERN =
  /^(.*?)(\d(?:[\d\s\u00a0\u202f]*\d)?(?:[.,]\d+)?)(.*)$/u;

/**
 * Extrait la partie numérique d'une statistique éditoriale ("30+", "12 500 m²",
 * "4,8"…) pour pouvoir l'animer. Retourne null si aucune valeur numérique
 * n'est présente — dans ce cas la valeur est affichée sans animation.
 */
export function parseStatValue(raw: string): ParsedStatValue | null {
  const match = STAT_PATTERN.exec(raw);
  if (!match) {
    return null;
  }

  const [, prefix, numberPart, suffix] = match;
  const normalized = numberPart
    .replace(/[\s\u00a0\u202f]/gu, "")
    .replace(",", ".");
  const target = Number.parseFloat(normalized);
  if (Number.isNaN(target)) {
    return null;
  }

  const decimalMatch = /[.,](\d+)$/.exec(numberPart.trim());

  return {
    original: raw,
    prefix,
    suffix,
    target,
    decimals: decimalMatch ? decimalMatch[1].length : 0,
    grouped: /\d[\s\u00a0\u202f]\d/u.test(numberPart),
  };
}

/**
 * Formate une valeur intermédiaire d'animation dans le même style que la
 * valeur d'origine (préfixe, suffixe, virgule décimale, milliers espacés).
 */
export function formatStatValue(parsed: ParsedStatValue, value: number): string {
  const rounded = value.toFixed(parsed.decimals);
  let [integerPart, decimalPart] = rounded.split(".");

  if (parsed.grouped) {
    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  const number = decimalPart ? `${integerPart},${decimalPart}` : integerPart;
  return `${parsed.prefix}${number}${parsed.suffix}`;
}

export const REGEX_PATTERNS = {
  /** Format horaire 24h strict : 00:00 à 23:59 */
  time24h: /^([01]\d|2[0-3]):([0-5]\d)$/,
  /** Entier positif (sans signe, sans décimale) */
  positiveInt: /^\d+$/,
  /** Nombre décimal français ou international, max 2 décimales */
  decimalMax2: /^\d+(?:[.,]\d{1,2})?$/,
  /** Date ISO AAAA-MM-JJ */
  isoDate: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
  /** Libellé sécurisé (lettres, chiffres, espaces, ponctuation courante, sans < > ; { }) */
  safeLabel: /^[\p{L}\p{N}\s.,'’\-–—/()°&+:]*$/u,
} as const;

export interface ValidationResult<T = number> {
  valid: boolean;
  value?: T;
  error?: string;
}

export function validateTime24h(raw: string, fieldName = 'Horaire'): ValidationResult<string> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: `${fieldName} requis (format HH:MM, ex: 08:30).` };
  }
  if (!REGEX_PATTERNS.time24h.test(trimmed)) {
    return { valid: false, error: `${fieldName} invalide : utilisez le format 24h HH:MM (ex: 08:30).` };
  }
  return { valid: true, value: trimmed };
}

export function validateIntRange(
  raw: string,
  min: number,
  max: number,
  fieldName: string,
  unit = '',
): ValidationResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: `${fieldName} requis (${min} à ${max}${unit ? ` ${unit}` : ''}).` };
  }
  if (!REGEX_PATTERNS.positiveInt.test(trimmed)) {
    return {
      valid: false,
      error: `${fieldName} invalide : saisissez un nombre entier positif (ex: ${min === 0 ? 30 : min}).`,
    };
  }
  const num = Number(trimmed);
  if (num < min || num > max) {
    return {
      valid: false,
      error: `${fieldName} hors plage : doit être compris entre ${min} et ${max}${unit ? ` ${unit}` : ''}.`,
    };
  }
  return { valid: true, value: num };
}

export function validateDecimalRange(
  raw: string,
  min: number,
  max: number,
  fieldName: string,
  example = '12,31',
): ValidationResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: `${fieldName} requis (ex: ${example}).` };
  }
  if (!REGEX_PATTERNS.decimalMax2.test(trimmed)) {
    return {
      valid: false,
      error: `${fieldName} invalide : utilisez des chiffres avec 2 décimales max (ex: ${example}).`,
    };
  }
  const num = Number(trimmed.replace(',', '.'));
  if (!Number.isFinite(num) || num < min || num > max) {
    return {
      valid: false,
      error: `${fieldName} doit être compris entre ${min.toLocaleString('fr-FR')} et ${max.toLocaleString('fr-FR')}.`,
    };
  }
  return { valid: true, value: num };
}

export function validateIsoDate(raw: string, fieldName = 'Date'): ValidationResult<Date> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: `${fieldName} requise (AAAA-MM-JJ).` };
  }
  if (!REGEX_PATTERNS.isoDate.test(trimmed)) {
    return { valid: false, error: `${fieldName} invalide : format AAAA-MM-JJ attendu.` };
  }
  const [y, m, d] = trimmed.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return { valid: false, error: `${fieldName} inexistante dans le calendrier.` };
  }
  return { valid: true, value: dt };
}

export function validateSafeLabel(
  raw: string,
  fieldName = 'Champ',
  maxLength = 80,
): ValidationResult<string> {
  if (raw.length > maxLength) {
    return { valid: false, error: `${fieldName} trop long (maximum ${maxLength} caractères).` };
  }
  if (!REGEX_PATTERNS.safeLabel.test(raw)) {
    return {
      valid: false,
      error: `${fieldName} contient des caractères non autorisés (évitez < > ; { } =).`,
    };
  }
  return { valid: true, value: raw };
}

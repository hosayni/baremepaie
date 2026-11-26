export function loadStoredJson<T>(key: string): Partial<T> | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as Partial<T>;
  } catch {
    return null;
  }
}

export function saveStoredJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function readFiniteNumber(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val === 'number' && Number.isFinite(val) && val >= min && val <= max) {
    return val;
  }
  return fallback;
}

export function readIntInRange(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val === 'number' && Number.isInteger(val) && val >= min && val <= max) {
    return val;
  }
  return fallback;
}

export function readOneOf<T extends string | number>(
  val: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(val as T) ? (val as T) : fallback;
}

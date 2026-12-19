/**
 * Pure sanitization and validation helpers for user-supplied text and cells.
 */

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

/**
 * Escapes HTML special characters and strips control characters from text.
 * @param {unknown} input
 * @returns {string}
 */
export function sanitizeText(input) {
  if (input === null || input === undefined) return '';
  const str = String(input)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, (ch) => (ch === '<' ? '&lt;' : '&gt;'))
    .trim();
  return str;
}

/**
 * Neutralizes spreadsheet formula injection by prefixing dangerous leading characters.
 * @param {unknown} value
 * @returns {string}
 */
export function neutralizeFormulaCell(value) {
  if (value === null || value === undefined) return '';
  const str = sanitizeText(value);
  if (FORMULA_PREFIX_RE.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Parses an energy value (1-10). Returns null and a warning if non-numeric (e.g. "high").
 * @param {unknown} raw
 * @returns {{ value: number | null, warning: string | null }}
 */
export function parseEnergy(raw) {
  if (raw === null || raw === undefined || raw === '') {
    return { value: null, warning: null };
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const clamped = Math.max(1, Math.min(10, Math.round(raw * 10) / 10));
    return { value: clamped, warning: null };
  }
  const str = String(raw).trim();
  const num = Number(str);
  if (str !== '' && Number.isFinite(num) && num >= 1 && num <= 10) {
    return { value: Math.round(num * 10) / 10, warning: null };
  }
  return {
    value: null,
    warning: `Non-numeric energy "${sanitizeText(str)}" ignored in averages`,
  };
}

/**
 * Parses a date string (YYYY-MM-DD) into a 0-based month index and YYYY-MM key.
 * @param {unknown} rawDate
 * @returns {{ valid: boolean, monthIndex: number | null, monthKey: string | null, warning: string | null }}
 */
export function parseDateMonth(rawDate) {
  if (rawDate === null || rawDate === undefined || String(rawDate).trim() === '') {
    return {
      valid: false,
      monthIndex: null,
      monthKey: null,
      warning: 'Blank or missing date',
    };
  }
  const str = String(rawDate).trim();
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(str);
  if (isoMatch) {
    const month = Number(isoMatch[2]);
    if (month >= 1 && month <= 12) {
      return {
        valid: true,
        monthIndex: month - 1,
        monthKey: `${isoMatch[1]}-${String(month).padStart(2, '0')}`,
        warning: null,
      };
    }
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    const m = parsed.getUTCMonth();
    const y = parsed.getUTCFullYear();
    return {
      valid: true,
      monthIndex: m,
      monthKey: `${y}-${String(m + 1).padStart(2, '0')}`,
      warning: null,
    };
  }
  return {
    valid: false,
    monthIndex: null,
    monthKey: null,
    warning: `Unrecognized date "${sanitizeText(str)}"`,
  };
}

import {
  neutralizeFormulaCell,
  parseDateMonth,
  parseEnergy,
  sanitizeText,
} from './sanitize';

export const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 5000;
const ALLOWED_EXTENSIONS = ['.csv', '.xlsx'];

/**
 * Validates an uploaded file's extension and size (<= 2 MB).
 * @param {File} file
 * @returns {{ ok: boolean, ext: string, error?: string }}
 */
export function validateUploadFile(file) {
  if (!file) {
    return { ok: false, ext: '', error: 'No file selected.' };
  }
  const name = String(file.name || '').toLowerCase();
  const ext = ALLOWED_EXTENSIONS.find((e) => name.endsWith(e)) || '';
  if (!ext) {
    return {
      ok: false,
      ext: '',
      error: 'Unsupported file type. Please upload a .csv or .xlsx file.',
    };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      ok: false,
      ext,
      error: `File is ${mb} MB, exceeding the 2 MB limit.`,
    };
  }
  return { ok: true, ext };
}

/**
 * Splits a single CSV line respecting double-quoted fields.
 * @param {string} line
 * @returns {Array<string>}
 */
function splitCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Normalizes a raw row object into a ReflectAI entry and records any row-level warnings.
 * @param {object} raw
 * @param {number} rowNum
 * @param {string} defaultType
 * @param {number} indexOffset
 * @returns {{ entry: object | null, error: string | null }}
 */
function normalizeRow(raw, rowNum, defaultType, indexOffset) {
  const typeVal = sanitizeText(raw.type || defaultType || 'journal').toLowerCase();
  const validType = ['journal', 'calendar', 'expense', 'project', 'retro'].includes(typeVal)
    ? typeVal
    : 'journal';

  const prefixMap = {
    journal: 'J',
    calendar: 'C',
    expense: 'E',
    project: 'P',
    retro: 'R',
  };
  const prefix = prefixMap[validType] || 'U';
  const id = neutralizeFormulaCell(raw.id) || `${prefix}-U${String(indexOffset + rowNum).padStart(3, '0')}`;
  const title = neutralizeFormulaCell(raw.title || raw.summary || '');
  const text = neutralizeFormulaCell(raw.text || raw.notes || raw.description || '');
  const dateStr = sanitizeText(raw.date || '');

  if (!title && !text) {
    return {
      entry: null,
      error: `Row ${rowNum}: skipped empty row (no title or text).`,
    };
  }

  const dateCheck = parseDateMonth(dateStr);
  const energyCheck = parseEnergy(raw.energy);
  const hoursNum = raw.hours !== undefined && raw.hours !== '' && Number.isFinite(Number(raw.hours))
    ? Number(raw.hours)
    : undefined;
  const amountNum = raw.amount !== undefined && raw.amount !== '' && Number.isFinite(Number(raw.amount))
    ? Number(raw.amount)
    : undefined;

  const warnings = [];
  if (!dateCheck.valid && dateCheck.warning) warnings.push(dateCheck.warning);
  if (energyCheck.warning) warnings.push(energyCheck.warning);

  const privateRaw = String(raw.private || '').trim().toLowerCase();
  const isPrivate = privateRaw === 'true' || privateRaw === '1' || privateRaw === 'yes';

  return {
    entry: {
      id,
      type: validType,
      date: dateStr,
      title: title || `${validType} entry`,
      text: text || title,
      energy: raw.energy !== undefined && raw.energy !== '' ? (energyCheck.value ?? sanitizeText(raw.energy)) : undefined,
      hours: hoursNum,
      amount: amountNum,
      tags: raw.tags ? String(raw.tags).split(/[;|]/).map((t) => sanitizeText(t)).filter(Boolean) : [],
      private: isPrivate,
    },
    error: warnings.length > 0 ? `Row ${rowNum} (${id}): ${warnings.join('; ')}` : null,
  };
}

/**
 * Converts a 2D array of spreadsheet rows (from CSV or XLSX) into entries and per-row reports.
 * @param {Array<Array<unknown>>} rows
 * @param {string} defaultType
 * @param {number} indexOffset
 * @returns {{ entries: Array<object>, rowErrors: Array<string> }}
 */
export function parseSpreadsheetRows(rows, defaultType = 'journal', indexOffset = 1) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { entries: [], rowErrors: ['No rows found in file.'] };
  }

  const headerCells = rows[0].map((h) => String(h || '').trim().toLowerCase());
  const hasHeader = headerCells.some((h) =>
    ['date', 'title', 'text', 'notes', 'energy', 'hours', 'type', 'id'].includes(h)
  );

  const dataRows = (hasHeader ? rows.slice(1) : rows).slice(0, MAX_IMPORT_ROWS);
  const entries = [];
  const rowErrors = [];
  if ((hasHeader ? rows.length - 1 : rows.length) > MAX_IMPORT_ROWS) {
    rowErrors.push(`Truncated import to ${MAX_IMPORT_ROWS} rows for browser safety.`);
  }

  dataRows.forEach((cells, idx) => {
    const rowNum = hasHeader ? idx + 2 : idx + 1;
    if (!Array.isArray(cells) || cells.every((c) => c === null || c === undefined || String(c).trim() === '')) {
      return;
    }

    const raw = {};
    if (hasHeader) {
      headerCells.forEach((col, cIdx) => {
        if (col) raw[col] = cells[cIdx];
      });
    } else {
      raw.date = cells[0];
      raw.title = cells[1];
      raw.text = cells[2] ?? cells[1];
      raw.energy = cells[3];
      raw.hours = cells[4];
    }

    const { entry, error } = normalizeRow(raw, rowNum, defaultType, indexOffset);
    if (entry) entries.push(entry);
    if (error) rowErrors.push(error);
  });

  return { entries, rowErrors };
}

/**
 * Parses CSV text into normalized entries and per-row warnings/errors.
 * @param {string} csvText
 * @param {string} defaultType
 * @param {number} indexOffset
 * @returns {{ entries: Array<object>, rowErrors: Array<string> }}
 */
export function parseCsvText(csvText, defaultType = 'journal', indexOffset = 1) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { entries: [], rowErrors: ['Input is empty.'] };
  }

  const rows = lines.map(splitCsvLine);
  return parseSpreadsheetRows(rows, defaultType, indexOffset);
}

/**
 * Parses pasted text (auto-detecting CSV vs pipe-delimited vs plain lines).
 * @param {string} text
 * @param {string} defaultType
 * @param {number} indexOffset
 * @returns {{ entries: Array<object>, rowErrors: Array<string> }}
 */
export function parsePastedText(text, defaultType = 'journal', indexOffset = 1) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    return { entries: [], rowErrors: ['Please paste some text before importing.'] };
  }

  const firstLine = trimmed.split(/\r?\n/)[0] || '';
  if (firstLine.includes(',') && (firstLine.toLowerCase().includes('date') || firstLine.toLowerCase().includes('title') || trimmed.split(/\r?\n/).length > 1)) {
    return parseCsvText(trimmed, defaultType, indexOffset);
  }

  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const entries = [];
  const rowErrors = [];

  lines.forEach((line, idx) => {
    const rowNum = idx + 1;
    if (line.includes('|')) {
      const parts = line.split('|').map((p) => p.trim());
      const { entry, error } = normalizeRow(
        { date: parts[0], title: parts[1], text: parts[2] || parts[1], energy: parts[3], hours: parts[4] },
        rowNum,
        defaultType,
        indexOffset
      );
      if (entry) entries.push(entry);
      if (error) rowErrors.push(error);
    } else {
      const dateMatch = /^(\d{4}-\d{2}-\d{2})\s+(.+)$/.exec(line);
      const raw = dateMatch
        ? { date: dateMatch[1], title: dateMatch[2].slice(0, 48), text: dateMatch[2] }
        : { date: '', title: line.slice(0, 48), text: line };
      const { entry, error } = normalizeRow(raw, rowNum, defaultType, indexOffset);
      if (entry) entries.push(entry);
      if (error) rowErrors.push(error);
    }
  });

  return { entries, rowErrors };
}

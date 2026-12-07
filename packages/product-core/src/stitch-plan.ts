export type Construction = "flat" | "round";
export type Unit = "cm" | "in";

export interface Swatch {
  id: string;
  name: string;
  yarn: string;
  needleMm: number;
  stitchPattern: string;
  construction: Construction;
  stitches: number;
  rows: number;
  blockedWidth: number;
  blockedHeight: number;
  rawHeight?: number;
}

export interface PatternSize {
  name: string;
  stitches: number;
}

export interface Comparison {
  id: string;
  name: string;
  construction: Construction;
  targetWidth: number;
  targetLength: number;
  sizes: PatternSize[];
  swatches: Swatch[];
}

export interface Selection {
  sizeIndex: number;
  swatchIndex: number;
}

export interface SavedPlan {
  id: string;
  revision: 1;
  comparison: Comparison;
  selection: Selection;
}

export interface Library {
  version: 1;
  swatches: Swatch[];
  plans: SavedPlan[];
}

export class BackupError extends Error {
  constructor(readonly kind: "invalid" | "conflict") {
    super(kind);
  }
}

// All lengths at the storage boundary are whole micrometres.
const MICROMETRES: Record<Unit, number> = { cm: 10_000, in: 25_400 };
const MIN_LENGTH = 1_000;
const MAX_LENGTH = 10_000_000;

export function parseDecimal(input: string, locale: string): number | null {
  const separator = new Intl.NumberFormat(locale).formatToParts(1.1)
    .find(part => part.type === "decimal")?.value ?? ".";
  const parts = input.trim().split(separator);
  const [whole, fraction] = parts;
  if (parts.length > 2 || !/^[0-9]*$/.test(whole ?? "") ||
    (fraction === undefined ? !whole : !/^[0-9]+$/.test(fraction))) return null;
  const value = Number(parts.join("."));
  return Number.isFinite(value) ? value : null;
}

export function parseLength(input: string, unit: Unit, locale: string): number | null {
  const value = parseDecimal(input, locale);
  if (value === null) return null;
  const micrometres = Math.round(value * MICROMETRES[unit]);
  return isLength(micrometres) ? micrometres : null;
}

export function parseCount(input: string): number | null {
  const value = Number(input);
  return /^[0-9]+$/.test(input.trim()) && isCount(value) ? value : null;
}

export function precision(micrometres: number, unit: Unit): number {
  const value = Math.abs(micrometres) * 10 / MICROMETRES[unit];
  const tenths = Math.round(value + Number.EPSILON * value);
  return tenths === 0 ? 0 : Math.sign(micrometres) * tenths / 10;
}

export function compareSizes(comparison: Comparison) {
  return comparison.sizes.map(size =>
    comparison.swatches.map(swatch => {
      const width = size.stitches * swatch.blockedWidth / swatch.stitches;
      return { width, difference: width - comparison.targetWidth };
    }));
}

export function workingLength(target: number, swatch: Swatch) {
  const rows = Math.max(1, Math.round(target * swatch.rows / swatch.blockedHeight));
  const rawLength = swatch.rawHeight === undefined ? null : rows * swatch.rawHeight / swatch.rows;
  return { rows, rawLength };
}

export function buildPlan(id: string, comparison: Comparison, selection: Selection): SavedPlan {
  const plan: SavedPlan = { id, revision: 1, comparison, selection };
  if (!isPlan(plan)) throw new Error("Invalid comparison or selection");
  return {
    ...plan,
    selection: { ...selection },
    comparison: {
      ...comparison,
      sizes: comparison.sizes.map(size => ({ ...size })),
      swatches: comparison.swatches.map(swatch => ({ ...swatch })),
    },
  };
}

export function emptyLibrary(): Library {
  return { version: 1, swatches: [], plans: [] };
}

export const MAX_BACKUP_SIZE = 5 * 1024 * 1024;

function exceedsBackupLimit(raw: string): boolean {
  if (raw.length > MAX_BACKUP_SIZE) return true;
  let bytes = 0;
  for (const char of raw) {
    const codePoint = char.codePointAt(0)!;
    bytes += codePoint <= 0x7f ? 1 : codePoint <= 0x7ff ? 2 : codePoint <= 0xffff ? 3 : 4;
    if (bytes > MAX_BACKUP_SIZE) return true;
  }
  return false;
}

export function encodeBackup(library: Library): string {
  return JSON.stringify(library);
}

export function decodeBackup(raw: string): Library {
  if (exceedsBackupLimit(raw)) throw new BackupError("invalid");
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new BackupError("invalid");
  }
  if (!object(value) || value.version !== 1 ||
    !Array.isArray(value.swatches) || !value.swatches.every(isSwatch) ||
    !Array.isArray(value.plans) || !value.plans.every(isPlan) ||
    !uniqueIds(value.swatches) || !uniqueIds(value.plans)) {
    throw new BackupError("invalid");
  }
  return { version: 1, swatches: value.swatches, plans: value.plans };
}

export function mergeBackup(existing: Library, incoming: Library): Library {
  return {
    version: 1,
    swatches: mergeRecords(existing.swatches, incoming.swatches),
    plans: mergeRecords(existing.plans, incoming.plans),
  };
}

function mergeRecords<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const records = new Map(existing.map(record => [record.id, record]));
  for (const record of incoming) {
    const match = records.get(record.id);
    if (match && canonicalJson(match) !== canonicalJson(record)) throw new BackupError("conflict");
    if (!match) records.set(record.id, record);
  }
  return [...records.values()];
}

function canonicalJson(value: unknown): string {
  return JSON.stringify(value, (_key, entry: unknown) =>
    object(entry) ? Object.fromEntries(Object.keys(entry).sort().map(key => [key, entry[key]])) : entry);
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function onlyKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every(key => allowed.includes(key));
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 100;
}

function construction(value: unknown): value is Construction {
  return value === "flat" || value === "round";
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 9999;
}

function isLength(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= MIN_LENGTH && value <= MAX_LENGTH;
}

function uniqueIds(values: { id: string }[]): boolean {
  return new Set(values.map(value => value.id)).size === values.length;
}

function isSwatch(value: unknown): value is Swatch {
  return object(value) && onlyKeys(value, [
    "id", "name", "yarn", "needleMm", "stitchPattern", "construction", "stitches",
    "rows", "blockedWidth", "blockedHeight", "rawHeight",
  ]) &&
    text(value.id) && text(value.name) && text(value.yarn) && text(value.stitchPattern) &&
    typeof value.needleMm === "number" && value.needleMm >= 0.1 && value.needleMm <= 100 &&
    construction(value.construction) && isCount(value.stitches) && isCount(value.rows) &&
    isLength(value.blockedWidth) && isLength(value.blockedHeight) &&
    (value.rawHeight === undefined || isLength(value.rawHeight));
}

function isSize(value: unknown): value is PatternSize {
  return object(value) && onlyKeys(value, ["name", "stitches"]) && text(value.name) && isCount(value.stitches);
}

function isComparison(value: unknown): value is Comparison {
  if (!object(value) || !onlyKeys(value, ["id", "name", "construction", "targetWidth", "targetLength", "sizes", "swatches"]) ||
    !text(value.id) || !text(value.name) || !construction(value.construction) ||
    !isLength(value.targetWidth) || !isLength(value.targetLength) ||
    !Array.isArray(value.sizes) || value.sizes.length < 1 || value.sizes.length > 3 || !value.sizes.every(isSize) ||
    !Array.isArray(value.swatches) || value.swatches.length < 1 || value.swatches.length > 2 ||
    !value.swatches.every(isSwatch) || !uniqueIds(value.swatches)) return false;
  const pattern = value.swatches[0]?.stitchPattern.trim().toLowerCase();
  return value.swatches.every(swatch => swatch.construction === value.construction &&
    swatch.stitchPattern.trim().toLowerCase() === pattern);
}

function isPlan(value: unknown): value is SavedPlan {
  if (!object(value) || !onlyKeys(value, ["id", "revision", "comparison", "selection"]) ||
    !text(value.id) || value.revision !== 1 || !isComparison(value.comparison) ||
    !object(value.selection) || !onlyKeys(value.selection, ["sizeIndex", "swatchIndex"])) return false;
  const { sizeIndex, swatchIndex } = value.selection;
  return typeof sizeIndex === "number" && Number.isInteger(sizeIndex) &&
    sizeIndex >= 0 && sizeIndex < value.comparison.sizes.length &&
    typeof swatchIndex === "number" && Number.isInteger(swatchIndex) &&
    swatchIndex >= 0 && swatchIndex < value.comparison.swatches.length;
}

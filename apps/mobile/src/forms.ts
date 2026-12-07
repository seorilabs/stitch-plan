import {
  parseCount, parseDecimal, parseLength, precision,
  type Comparison, type Construction, type SupportedLocale, type Swatch, type Unit,
} from "@seorilabs/product-core";

export interface Draft {
  id: string;
  unit: Unit;
  numberLocale: SupportedLocale;
  name: string;
  construction: Construction;
  targetWidth: string;
  targetLength: string;
  sizes: { name: string; stitches: string }[];
  swatchIds: string[];
}

export interface SwatchInput {
  name: string;
  yarn: string;
  stitchPattern: string;
  needle: string;
  construction: Construction;
  stitches: string;
  rows: string;
  blockedWidth: string;
  blockedHeight: string;
  rawHeight: string;
}

export function id() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function newDraft(unit: Unit, numberLocale: SupportedLocale): Draft {
  return { id: id(), unit, numberLocale, name: "", construction: "round", targetWidth: "",
    targetLength: "", sizes: [{ name: "", stitches: "" }], swatchIds: [] };
}

export function dimensions(value: number, unit: Unit, locale: string, signed = false): string {
  const number = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1,
    signDisplay: signed ? "exceptZero" : "auto", useGrouping: false }).format(precision(value, unit));
  return `${number} ${unit}`;
}

function lengthText(value: number, unit: Unit, locale: string) {
  return numberText(value / (unit === "cm" ? 10_000 : 25_400), locale);
}

function numberText(value: number, locale: string) {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 6, useGrouping: false }).format(value);
}

export function duplicateDraft(comparison: Comparison, unit: Unit, locale: SupportedLocale, library: Swatch[]): Draft {
  return { ...newDraft(unit, locale),
    name: comparison.name, construction: comparison.construction,
    targetWidth: lengthText(comparison.targetWidth, unit, locale),
    targetLength: lengthText(comparison.targetLength, unit, locale),
    sizes: comparison.sizes.map(size => ({ name: size.name, stitches: String(size.stitches) })),
    swatchIds: comparison.swatches.filter(swatch => library.some(entry => entry.id === swatch.id))
      .map(swatch => swatch.id),
  };
}

export function asComparison(draft: Draft, library: Swatch[]) {
  const targetWidth = parseLength(draft.targetWidth, draft.unit, draft.numberLocale);
  const targetLength = parseLength(draft.targetLength, draft.unit, draft.numberLocale);
  const sizes = draft.sizes.map(size => ({ name: size.name.trim(), stitches: parseCount(size.stitches) }));
  const swatches = draft.swatchIds.map(swatchId => library.find(swatch => swatch.id === swatchId));
  const pattern = swatches[0]?.stitchPattern.trim().toLowerCase();
  return {
    validName: Boolean(draft.name.trim()), targetWidth, targetLength, sizes,
    validSwatches: swatches.length > 0 && swatches.every(swatch => swatch &&
      swatch.construction === draft.construction && swatch.stitchPattern.trim().toLowerCase() === pattern),
    make(): Comparison | null {
      if (!this.validName || !targetWidth || !targetLength || !this.validSwatches ||
        !sizes.every(size => size.name && size.stitches !== null)) return null;
      return {
        id: draft.id, name: draft.name.trim(), construction: draft.construction, targetWidth, targetLength,
        sizes: sizes.map(size => ({ name: size.name, stitches: size.stitches! })),
        swatches: swatches.filter((swatch): swatch is Swatch => swatch !== undefined),
      };
    },
  };
}

export function swatchInput(swatch: Swatch | undefined, construction: Construction, unit: Unit, locale: string): SwatchInput {
  if (!swatch) return { name: "", yarn: "", stitchPattern: "", needle: "", construction,
    stitches: "", rows: "", blockedWidth: "", blockedHeight: "", rawHeight: "" };
  return { name: swatch.name, yarn: swatch.yarn, stitchPattern: swatch.stitchPattern,
    needle: numberText(swatch.needleMm, locale), construction: swatch.construction,
    stitches: String(swatch.stitches), rows: String(swatch.rows),
    blockedWidth: lengthText(swatch.blockedWidth, unit, locale),
    blockedHeight: lengthText(swatch.blockedHeight, unit, locale),
    rawHeight: swatch.rawHeight === undefined ? "" : lengthText(swatch.rawHeight, unit, locale),
  };
}

export function asSwatch(input: SwatchInput, unit: Unit, locale: string, existingId: string | undefined) {
  const name = input.name.trim();
  const yarn = input.yarn.trim();
  const stitchPattern = input.stitchPattern.trim();
  const needleMm = parseDecimal(input.needle, locale);
  const stitches = parseCount(input.stitches);
  const rows = parseCount(input.rows);
  const blockedWidth = parseLength(input.blockedWidth, unit, locale);
  const blockedHeight = parseLength(input.blockedHeight, unit, locale);
  const hasRaw = Boolean(input.rawHeight.trim());
  const rawHeight = hasRaw ? parseLength(input.rawHeight, unit, locale) : undefined;
  const errors = {
    name: !name, yarn: !yarn, stitchPattern: !stitchPattern,
    needle: needleMm === null || needleMm < .1 || needleMm > 100,
    stitches: stitches === null, rows: rows === null,
    blockedWidth: blockedWidth === null, blockedHeight: blockedHeight === null,
    rawHeight: hasRaw && rawHeight === null,
  };
  const swatch: Swatch | null = Object.values(errors).some(Boolean) ||
    needleMm === null || stitches === null || rows === null ||
    blockedWidth === null || blockedHeight === null || rawHeight === null
    ? null : { id: existingId ?? id(), name, yarn, stitchPattern, needleMm, stitches, rows,
      blockedWidth, blockedHeight, rawHeight, construction: input.construction };
  return { errors, swatch };
}

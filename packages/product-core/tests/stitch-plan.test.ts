import { describe, expect, it } from "vitest";
import {
  buildPlan, compareSizes, decodeBackup, emptyLibrary, encodeBackup, mergeBackup,
  MAX_BACKUP_SIZE, parseCount, parseLength, precision, workingLength,
  type Comparison, type Swatch,
} from "../src/stitch-plan";

const swatch: Swatch = {
  id: "a", name: "A", yarn: "Wool", needleMm: 4, stitchPattern: "Stockinette",
  construction: "round", stitches: 22, rows: 30,
  blockedWidth: 100_000, blockedHeight: 100_000, rawHeight: 93_750,
};
const other: Swatch = { ...swatch, id: "b", name: "B", stitches: 24, rows: 28, rawHeight: 92_500 };
const comparison: Comparison = {
  id: "compare", construction: "round", name: "Sweater", targetWidth: 1_000_000,
  targetLength: 600_000, sizes: [200, 220, 240].map(stitches => ({ name: String(stitches), stitches })),
  swatches: [swatch, other],
};

describe("measurement", () => {
  it("keeps marked 4 in and 10 cm measurements distinct", () => {
    expect(parseLength("4", "in", "en")).toBe(101_600);
    expect(parseLength("10", "cm", "en")).toBe(100_000);
    expect(parseLength("9,375", "cm", "de")).toBe(93_750);
    expect(parseLength("9,375", "cm", "en")).toBeNull();
    expect(parseLength("1.234,5", "cm", "de")).toBeNull();
    expect(parseLength("1e2", "cm", "en")).toBeNull();
    expect(parseLength("0", "cm", "en")).toBeNull();
    expect(parseLength(".5", "in", "en")).toBe(12_700);
    expect(parseLength(",5", "cm", "de")).toBe(5_000);
    expect(parseLength("0.03937", "in", "en")).toBe(1000);
    expect(parseLength("0.0999", "cm", "en")).toBeNull();
    expect(parseLength("1000.001", "cm", "en")).toBeNull();
    expect(parseCount("1.5")).toBeNull();
    expect(parseCount("9999")).toBe(9999);
    expect(parseCount("10000")).toBeNull();
  });
});

describe("compare and plan", () => {
  it("compares all sizes at their own blocked gauge and carries each difference", () => {
    const results = compareSizes(comparison).map(row =>
      row.map(cell => [precision(cell.width, "cm"), precision(cell.difference, "cm")]));
    expect(results).toEqual([
      [[90.9, -9.1], [83.3, -16.7]],
      [[100, 0], [91.7, -8.3]],
      [[109.1, 9.1], [100, 0]],
    ]);
    const flat = { ...comparison, construction: "flat" as const, sizes: [{ name: "Panel", stitches: 120 }],
      swatches: [{ ...swatch, construction: "flat" as const, stitches: 24 }] };
    expect(compareSizes(flat)[0]?.[0]?.width).toBe(500_000);
  });

  it("uses blocked gauge for rows and raw gauge for the length on the needles", () => {
    expect(workingLength(comparison.targetLength, swatch)).toEqual({ rows: 180, rawLength: 562_500 });
    expect(precision(562_500, "cm")).toBe(56.3);
    expect(workingLength(comparison.targetLength, other)).toEqual({ rows: 168, rawLength: 555_000 });
    expect(workingLength(1_000, { ...swatch, rawHeight: undefined })).toEqual({ rows: 1, rawLength: null });
  });

  it("preserves a snapshot when the underlying swatch or draft changes", () => {
    const plan = buildPlan("p", comparison, { sizeIndex: 1, swatchIndex: 0 });
    expect(plan.comparison.swatches[0]).not.toBe(swatch);
    expect(plan.comparison.swatches[0]?.blockedWidth).toBe(100_000);
    expect(plan.comparison.sizes[1]?.stitches).toBe(220);
    expect(() => buildPlan("p", comparison, { sizeIndex: 3, swatchIndex: 0 })).toThrow();
    expect(() => buildPlan("p", { ...comparison, swatches: [swatch, { ...other, stitchPattern: "Rib" }] }, { sizeIndex: 0, swatchIndex: 0 })).toThrow();
  });
});

describe("backup", () => {
  const plan = buildPlan("p", comparison, { sizeIndex: 1, swatchIndex: 0 });
  const library = { ...emptyLibrary(), swatches: [swatch, other], plans: [plan] };
  it("round trips saved values and skips identical records, independent of property order", () => {
    const decoded = decodeBackup(encodeBackup(library));
    expect(decoded).toEqual(library);
    expect(mergeBackup(library, decoded)).toEqual(library);
    const { id, ...rest } = swatch;
    expect(mergeBackup(library, { ...emptyLibrary(), swatches: [{ ...rest, id }] })).toEqual(library);
  });
  it("limits backups by UTF-8 bytes so exported and imported limits agree", () => {
    const oversized = JSON.stringify({ ...emptyLibrary(), padding: "한".repeat(Math.ceil(MAX_BACKUP_SIZE / 3)) });
    expect(oversized.length).toBeLessThan(MAX_BACKUP_SIZE);
    expect(() => decodeBackup(oversized)).toThrow();
  });

  it("rejects tampered values, references and versions before adding anything", () => {
    expect(() => decodeBackup("{")).toThrow();
    expect(() => decodeBackup(encodeBackup({ ...library, version: 2 } as never))).toThrow();
    expect(() => decodeBackup(encodeBackup({ ...library, swatches: [{ ...swatch, stitches: 0 }] }))).toThrow();
    expect(() => decodeBackup(encodeBackup({ ...library, plans: [{ ...plan, selection: { ...plan.selection, swatchIndex: 2 } }] }))).toThrow();
    expect(() => mergeBackup(library, { ...emptyLibrary(), swatches: [other, { ...swatch, yarn: "Linen" }] })).toThrow();
    expect(library.swatches[0]?.yarn).toBe("Wool");
  });
});

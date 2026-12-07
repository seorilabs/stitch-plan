import type { Comparison, Swatch } from "@seorilabs/product-core";
import type { Translate } from "./ui";

export function example(t: Translate): Comparison {
  const first: Swatch = {
    id: "example-a", name: "A", yarn: t("example.yarn"), needleMm: 4, stitchPattern: t("example.stockinette"),
    construction: "round", stitches: 22, rows: 30, blockedWidth: 100_000, blockedHeight: 100_000,
    rawHeight: 93_750,
  };
  const second = { ...first, id: "example-b", name: "B", needleMm: 3.5, stitches: 24, rows: 28, rawHeight: 92_500 };
  return {
    id: "example", name: t("example.name"), construction: "round", targetWidth: 1_000_000, targetLength: 600_000,
    sizes: ["S", "M", "L"].map((name, index) => ({ name, stitches: 200 + 20 * index })),
    swatches: [first, second],
  };
}

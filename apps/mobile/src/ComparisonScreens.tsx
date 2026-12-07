import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { compareSizes, workingLength, type Comparison, type Construction, type SavedPlan,
  type Selection, type SupportedLocale, type Swatch, type Unit } from "@seorilabs/product-core";
import { asComparison, dimensions, type Draft } from "./forms";
import { Body, Button, Field, Group, Heading, styles as common, usePalette, type Translate } from "./ui";

export function ConstructionPicker({ value, change, t }: {
  value: Construction; change: (value: Construction) => void; t: Translate;
}) {
  return <View style={common.row}>
    <Button selected={value === "round"} label={t("construction.round")} action={() => change("round")} />
    <Button selected={value === "flat"} label={t("construction.flat")} action={() => change("flat")} />
  </View>;
}

export function DraftScreen({ draft, swatches, change, compare, addSwatch, t }: {
  draft: Draft; swatches: Swatch[]; change: (draft: Draft) => void;
  compare: (comparison: Comparison) => void; addSwatch: () => void; t: Translate;
}) {
  const [showErrors, setShowErrors] = useState(false);
  const check = asComparison(draft, swatches);
  const setSize = (index: number, key: "name" | "stitches", value: string) =>
    change({ ...draft, sizes: draft.sizes.map((size, position) => position === index ? { ...size, [key]: value } : size) });
  const selected = swatches.find(swatch => swatch.id === draft.swatchIds[0]);
  const fits = (swatch: Swatch) => !selected ||
    swatch.stitchPattern.trim().toLowerCase() === selected.stitchPattern.trim().toLowerCase();
  const toggleSwatch = (swatch: Swatch) => change({ ...draft,
    swatchIds: draft.swatchIds.includes(swatch.id) ? draft.swatchIds.filter(swatchId => swatchId !== swatch.id) : [...draft.swatchIds, swatch.id],
  });
  return <>
    <Heading>{t("draft.title")}</Heading>
    <Group>
      <Field testID="draft-name" label={t("draft.name")} value={draft.name}
        error={showErrors && !check.validName ? t("error.required") : undefined}
        onChangeText={name => change({ ...draft, name })} />
      <ConstructionPicker value={draft.construction} t={t} change={construction => {
        if (construction !== draft.construction) change({ ...draft, construction, swatchIds: [] });
      }} />
      <Field testID="draft-width" label={t(draft.construction === "round" ? "draft.targetCircumference" : "draft.targetWidth", { unit: draft.unit })}
        value={draft.targetWidth} keyboardType="decimal-pad" error={showErrors && check.targetWidth === null ? t("error.length") : undefined}
        onChangeText={targetWidth => change({ ...draft, targetWidth })} />
      <Field testID="draft-length" label={t("draft.targetLength", { unit: draft.unit })}
        value={draft.targetLength} keyboardType="decimal-pad" error={showErrors && check.targetLength === null ? t("error.length") : undefined}
        onChangeText={targetLength => change({ ...draft, targetLength })} />
    </Group>
    <Group>
      <Body>{t("draft.sizes")}</Body>
      {draft.sizes.map((size, index) => <View key={index} style={common.row}>
        <View style={common.stretch}><Field testID={`size-name-${index}`} label={t("draft.size", { index: index + 1 })}
          value={size.name} placeholder={["S", "M", "L"][index]} onChangeText={value => setSize(index, "name", value)}
          error={showErrors && !check.sizes[index]?.name ? t("error.required") : undefined} /></View>
        <View style={common.stretch}><Field testID={`size-count-${index}`} label={t("swatch.stitches")} value={size.stitches}
          onChangeText={value => setSize(index, "stitches", value)} keyboardType="number-pad"
          error={showErrors && check.sizes[index]?.stitches === null ? t("error.count") : undefined} /></View>
      </View>)}
      <View style={common.row}>
        {draft.sizes.length < 3 ? <Button label={t("draft.addSize")} action={() => change({ ...draft, sizes: [...draft.sizes, { name: "", stitches: "" }] })} /> : null}
        {draft.sizes.length > 1 ? <Button label={t("draft.removeSize")} action={() => change({ ...draft, sizes: draft.sizes.slice(0, -1) })} /> : null}
      </View>
    </Group>
    <Group>
      <Body>{t("draft.chooseSwatches")}</Body>
      {swatches.filter(swatch => swatch.construction === draft.construction).map(swatch => {
        const checked = draft.swatchIds.includes(swatch.id);
        return <Button key={swatch.id} testID={`pick-swatch-${swatch.id}`}
          label={`${swatch.name} · ${swatch.yarn} · ${swatch.stitchPattern}`} selected={checked}
          disabled={!checked && (!fits(swatch) || draft.swatchIds.length >= 2)} action={() => toggleSwatch(swatch)} />;
      })}
      {showErrors && !check.validSwatches ? <Body error>{t("error.swatches")}</Body> : null}
      <Button label={t("swatch.add")} action={addSwatch} />
    </Group>
    <Button primary testID="compare-sizes" label={t("draft.compare")} action={() => {
      const result = check.make();
      if (result) compare(result);
      else setShowErrors(true);
    }} />
  </>;
}

export function ResultScreen({ comparison, unit, locale, t, sample, confirm }: {
  comparison: Comparison; unit: Unit; locale: SupportedLocale; t: Translate;
  sample: boolean; confirm: (selection: Selection) => void;
}) {
  const c = usePalette();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 360 || fontScale > 1.4;
  const [choice, select] = useState<Selection | null>(sample ? { sizeIndex: 1, swatchIndex: 0 } : null);
  const results = compareSizes(comparison);
  const needle = (value: number) => new Intl.NumberFormat(locale).format(value);
  return <>
    <Heading>{t("result.title")}</Heading>
    {sample ? <Body>{t("example.label")}</Body> : null}
    <Body>{t(comparison.construction === "round" ? "result.circumference" : "result.width",
      { value: dimensions(comparison.targetWidth, unit, locale) })}</Body>
    <Group>
      {!stacked ? <View style={styles.matrixRow}>
        <View style={styles.sizeLabel} />
        {comparison.swatches.map(swatch => <Text key={swatch.id} style={[styles.column, { color: c.muted }]}>
          {swatch.name} · {needle(swatch.needleMm)} mm
        </Text>)}
      </View> : null}
      {comparison.sizes.map((size, sizeIndex) => <View key={sizeIndex} style={stacked ? styles.stack : styles.matrixRow}>
        <Text style={[stacked ? common.label : styles.sizeLabel, { color: c.text }]}>{size.name} · {size.stitches}</Text>
        {comparison.swatches.map((swatch, swatchIndex) => {
          const cell = results[sizeIndex]?.[swatchIndex];
          if (!cell) return null;
          const active = choice?.sizeIndex === sizeIndex && choice.swatchIndex === swatchIndex;
          const estimate = dimensions(cell.width, unit, locale);
          const difference = dimensions(cell.difference, unit, locale, true);
          const reference = cell.difference === 0 ? t("result.onTarget") : difference;
          return <Pressable key={swatch.id} testID={`cell-${sizeIndex}-${swatchIndex}`}
            accessibilityRole="button" accessibilityState={{ selected: active }}
            accessibilityLabel={t("result.accessible", { size: size.name, count: size.stitches, swatch: swatch.name, estimate, difference: reference })}
            onPress={() => select({ sizeIndex, swatchIndex })}
            style={[styles.cell, !stacked && styles.column, { borderColor: active ? c.accent : c.border,
              backgroundColor: active ? c.wash : c.surface }]}>
            {stacked ? <Text style={[styles.delta, { color: c.muted }]}>{swatch.name} · {needle(swatch.needleMm)} mm</Text> : null}
            <Text style={[common.label, { color: c.text }]}>{estimate}</Text>
            <Text style={[styles.delta, { color: cell.difference === 0 ? c.accent : c.muted }]}>{reference}</Text>
            {active ? <Text style={[styles.delta, { color: c.accent }]}>{t("result.selected")}</Text> : null}
          </Pressable>;
        })}
      </View>)}
    </Group>
    <Body>{t("plan.estimate")}</Body>
    <Button primary testID="use-size" disabled={choice === null} label={t("result.useSize")} action={() => { if (choice) confirm(choice); }} />
  </>;
}

export function PlanScreen({ plan, unit, locale, t, sample, saved, busy, action }: {
  plan: SavedPlan; unit: Unit; locale: SupportedLocale; t: Translate;
  sample: boolean; saved: boolean; busy: boolean; action: () => void;
}) {
  const c = usePalette();
  const swatch = plan.comparison.swatches[plan.selection.swatchIndex]!;
  const size = plan.comparison.sizes[plan.selection.sizeIndex]!;
  const fit = compareSizes(plan.comparison)[plan.selection.sizeIndex]![plan.selection.swatchIndex]!;
  const length = workingLength(plan.comparison.targetLength, swatch);
  const number = new Intl.NumberFormat(locale, { useGrouping: false });
  return <>
    <Heading>{t("plan.title")}</Heading>
    {sample ? <Body>{t("example.label")}</Body> : null}
    <Body>{plan.comparison.name} · {size.name} · {swatch.name}</Body>
    <Group>
      <Metric label={t("plan.castOn")} value={number.format(size.stitches)} c={c} />
      <Metric label={t(plan.comparison.construction === "round" ? "plan.finishedCircumference" : "plan.finishedWidth")} value={dimensions(fit.width, unit, locale)} c={c} />
      <Metric label={t(plan.comparison.construction === "round" ? "plan.rounds" : "plan.rows")}
        value={number.format(length.rows)} c={c} />
      <Metric label={t("plan.workingLength")} value={length.rawLength === null ? t("plan.needsRaw") : dimensions(length.rawLength, unit, locale)} c={c} />
      <Metric label={t("plan.targetLength")} value={dimensions(plan.comparison.targetLength, unit, locale)} c={c} />
    </Group>
    <Body>{t("plan.estimate")}</Body>
    <Button primary disabled={busy} testID="plan-action" action={action}
      label={t(sample ? "home.new" : saved ? "plan.duplicate" : "plan.save")} />
  </>;
}

function Metric({ label, value, c }: { label: string; value: string; c: ReturnType<typeof usePalette> }) {
  return <View style={[styles.metric, { borderBottomColor: c.border }]}>
    <View style={styles.metricLabel}><Body>{label}</Body></View>
    <Text style={[styles.value, { color: c.accent }]}>{value}</Text>
  </View>;
}

const styles = StyleSheet.create({
  matrixRow: { flexDirection: "row", alignItems: "stretch", gap: 6 },
  stack: { gap: 7 },
  sizeLabel: { width: 55, paddingVertical: 9, fontSize: 14, fontWeight: "600" },
  column: { flex: 1, minWidth: 0, fontSize: 14, textAlign: "center", fontWeight: "600" },
  cell: { minHeight: 54, borderWidth: 1, borderRadius: 10, paddingHorizontal: 4, paddingVertical: 6,
    alignItems: "center", justifyContent: "center", gap: 2 },
  delta: { fontSize: 13, textAlign: "center" },
  metric: { paddingVertical: 7, gap: 8, flexDirection: "row", flexWrap: "wrap", alignItems: "center",
    justifyContent: "space-between", borderBottomWidth: StyleSheet.hairlineWidth },
  metricLabel: { flexGrow: 1, flexShrink: 1, maxWidth: "100%" },
  value: { flexShrink: 1, fontSize: 22, fontWeight: "700", fontVariant: ["tabular-nums"] },
});

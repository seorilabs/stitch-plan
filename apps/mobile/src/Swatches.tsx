import React, { useState } from "react";
import type { Construction, SupportedLocale, Swatch, Unit } from "@seorilabs/product-core";
import { ConstructionPicker } from "./ComparisonScreens";
import { asSwatch, swatchInput, type SwatchInput } from "./forms";
import { Body, Button, Field, Group, Heading, type Translate } from "./ui";

export function SwatchEditor({ existing, construction, unit, locale, busy, save, t }: {
  existing?: Swatch; construction: Construction; unit: Unit; locale: SupportedLocale; busy: boolean;
  save: (swatch: Swatch) => void; t: Translate;
}) {
  const [input, setInput] = useState(() => swatchInput(existing, construction, unit, locale));
  const [attempted, setAttempted] = useState(false);
  const { errors, swatch } = asSwatch(input, unit, locale, existing?.id);
  const fields = [
    { key: "name", label: t("swatch.name"), error: "error.required", keyboard: "default" },
    { key: "yarn", label: t("swatch.yarn"), error: "error.required", keyboard: "default" },
    { key: "needle", label: t("swatch.needle"), error: "error.needle", keyboard: "decimal-pad" },
    { key: "stitchPattern", label: t("swatch.pattern"), error: "error.required", keyboard: "default" },
    { key: "stitches", label: t("swatch.stitches"), error: "error.count", keyboard: "number-pad" },
    { key: "rows", label: t("swatch.rows"), error: "error.count", keyboard: "number-pad" },
    { key: "blockedWidth", label: t("swatch.blockedWidth", { unit }), error: "error.length", keyboard: "decimal-pad" },
    { key: "blockedHeight", label: t("swatch.blockedHeight", { unit }), error: "error.length", keyboard: "decimal-pad" },
    { key: "rawHeight", label: t("swatch.rawHeight", { unit }), error: "error.length", keyboard: "decimal-pad" },
  ] as const;
  const field = ({ key, label, error, keyboard }: typeof fields[number]) =>
    <Field key={key} testID={`swatch-${key}`} label={label} keyboardType={keyboard} value={input[key]}
      error={attempted && errors[key] ? t(error) : undefined}
      onChangeText={value => setInput(previous => ({ ...previous, [key]: value }))} />;
  return <>
    <Heading>{t(existing ? "swatch.edit" : "swatch.add")}</Heading>
    <Group>
      {fields.slice(0, 4).map(field)}
      <ConstructionPicker t={t} value={input.construction}
        change={value => setInput(previous => ({ ...previous, construction: value }))} />
    </Group>
    <Group>
      <Body>{t("swatch.instructions")}</Body>
      {fields.slice(4).map(field)}
    </Group>
    <Button primary label={t("swatch.save")} testID="save-swatch" disabled={busy} action={() => {
      setAttempted(true);
      if (swatch) save(swatch);
    }} />
  </>;
}

export function SwatchLibrary({ values, edit, add, t }: {
  values: Swatch[]; edit: (value: Swatch) => void; add: () => void; t: Translate;
}) {
  return <>
    <Heading>{t("swatch.library")}</Heading>
    {values.length === 0 ? <Body>{t("swatch.empty")}</Body> : null}
    {values.map(swatch => <Button key={swatch.id} label={`${swatch.name} · ${swatch.stitchPattern}`} action={() => edit(swatch)} />)}
    <Button primary label={t("swatch.add")} action={add} />
  </>;
}

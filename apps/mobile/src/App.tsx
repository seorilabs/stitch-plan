import React, { useEffect, useState } from "react";
import {
  ActivityIndicator, BackHandler, KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, Text, View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  BackupError, buildPlan, decodeBackup, emptyLibrary, encodeBackup, mergeBackup,
  type Comparison, type SavedPlan, type Selection, type SupportedLocale, type Swatch,
} from "@seorilabs/product-core";
import { DraftScreen, PlanScreen, ResultScreen } from "./ComparisonScreens";
import { SwatchEditor, SwatchLibrary } from "./Swatches";
import { duplicateDraft, id, newDraft, type Draft } from "./forms";
import { createTranslator } from "./i18n";
import { example } from "./example";
import { exportFile, importFile, LibraryBanner } from "./platform/runtime";
import { Body, Button, Group, Heading, styles as common, usePalette } from "./ui";
import { useSession } from "./useSession";

type Screen = "home" | "edit" | "result" | "plan" | "library" | "swatches" | "swatchEdit" | "settings";
const PRIVACY = process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL || "https://www.seorilabs.com/apps/stitch-plan/privacy/";
const LANGUAGE_NAMES: Record<SupportedLocale, string> = {
  en: "English", ko: "한국어", ja: "日本語", de: "Deutsch", fr: "Français", es: "Español",
  "pt-BR": "Português (Brasil)", it: "Italiano", nl: "Nederlands", pl: "Polski", tr: "Türkçe",
  id: "Bahasa Indonesia", vi: "Tiếng Việt", "zh-Hans": "简体中文", "zh-Hant": "繁體中文",
};

export function App() {
  return <SafeAreaProvider><Workspace /></SafeAreaProvider>;
}

function Workspace() {
  const palette = usePalette();
  const session = useSession();
  const { state, runtime, busy } = session;
  const t = createTranslator(state.locale);
  const [screen, setScreen] = useState<Screen>("home");
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [plan, setPlan] = useState<SavedPlan | null>(null);
  const [editingSwatch, setEditingSwatch] = useState<Swatch>();
  const [fromDraft, setFromDraft] = useState(false);
  const [sample, setSample] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [replacement, setReplacement] = useState<Draft | null>(null);
  const [message, setMessage] = useState<{ key: string; error: boolean } | null>(null);
  const saved = plan !== null && state.library.plans.some(entry => entry.id === plan.id);

  function go(next: Screen, preserveMessage = false) {
    if (!preserveMessage) setMessage(null);
    if (next !== "settings") setConfirmDelete(false);
    setReplacement(null);
    setScreen(next);
  }

  function back() {
    if (busy || screen === "home") return busy;
    if (screen === "result") go(sample ? "home" : "edit");
    else if (screen === "plan") go(saved ? "library" : "result");
    else if (screen === "swatchEdit") go(fromDraft ? "edit" : "swatches");
    else go("home");
    return true;
  }

  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", back);
    return () => listener.remove();
  });

  function replaceDraft(draft: Draft) {
    session.changeDraft(draft);
    setSample(false);
    go("edit");
  }

  function requestDraft(draft: Draft) {
    if (state.draft) setReplacement(draft);
    else replaceDraft(draft);
  }

  function openNew() {
    requestDraft(newDraft(state.unit, state.locale));
  }

  function openSwatch(entry?: Swatch, draft = false) {
    setEditingSwatch(entry);
    setFromDraft(draft);
    go("swatchEdit");
  }

  function openComparison(value: Comparison, isSample: boolean) {
    setComparison(value);
    setSample(isSample);
    go("result");
  }

  function selectSize(selection: Selection) {
    if (!comparison) return;
    setPlan(buildPlan(id(), comparison, selection));
    go("plan");
  }

  async function saveSwatch(swatch: Swatch) {
    try {
      const changed = await session.transact(async current => {
        let draft = current.draft;
        if (fromDraft && draft && draft.construction === swatch.construction && draft.swatchIds.length < 2) {
          const chosen = current.library.swatches.find(item => item.id === draft?.swatchIds[0]);
          if (!chosen || chosen.stitchPattern.trim().toLowerCase() === swatch.stitchPattern.trim().toLowerCase()) {
            draft = { ...draft, swatchIds: [...draft.swatchIds, swatch.id] };
          }
        }
        const swatches = current.library.swatches.some(entry => entry.id === swatch.id)
          ? current.library.swatches.map(entry => entry.id === swatch.id ? swatch : entry)
          : [...current.library.swatches, swatch];
        return { ...current, draft, library: { ...current.library, swatches } };
      });
      if (changed) go(fromDraft ? "edit" : "swatches");
    } catch {
      setMessage({ key: "error.save", error: true });
    }
  }

  async function savePlan() {
    if (!plan) return;
    try {
      const changed = await session.transact(async current => ({
        ...current, draft: null, library: { ...current.library, plans: [plan, ...current.library.plans] },
      }));
      if (changed) {
        go("library");
        setMessage({ key: "plan.saved", error: false });
      }
    } catch {
      setMessage({ key: "error.save", error: true });
    }
  }

  async function restoreFile() {
    try {
      const changed = await session.transact(async current => {
        const raw = await importFile();
        if (raw === null) return null;
        return { ...current, library: mergeBackup(current.library, decodeBackup(raw)) };
      });
      if (changed) setMessage({ key: "settings.imported", error: false });
    } catch (error) {
      const key = error instanceof BackupError && error.kind === "conflict" ? "error.conflict" : "error.backup";
      setMessage({ key, error: true });
    }
  }

  async function provideFile() {
    try {
      const raw = encodeBackup(state.library);
      decodeBackup(raw);
      await exportFile(raw);
    } catch {
      setMessage({ key: "error.backup", error: true });
    }
  }

  async function changeSetting(value: { unit: "cm" | "in" } | { locale: SupportedLocale }) {
    try {
      await session.transact(async current => ({ ...current, ...value }));
    } catch {
      setMessage({ key: "error.save", error: true });
    }
  }

  async function removeData() {
    try {
      const changed = await session.transact(async current => ({ ...current, draft: null, library: emptyLibrary() }));
      if (changed) {
        setConfirmDelete(false);
        setMessage({ key: "settings.deleted", error: false });
      }
    } catch {
      setMessage({ key: "error.save", error: true });
    }
  }

  const home = <>
    <Heading>{t("app.title")}</Heading>
    <Group>
      <Text style={[common.label, { color: palette.text }]}>{t("home.headline")}</Text>
      <Body>{t("home.guide")}</Body>
      {state.draft ? <Button primary label={t("home.resume")} action={() => go("edit")} /> : <Button primary label={t("home.new")} action={openNew} />}
      {state.draft ? <Button label={t("home.new")} action={openNew} /> : null}
      <Button label={t("home.example")} testID="open-example" action={() => openComparison(example(t), true)} />
    </Group>
    <View style={common.row}>
      <Button label={t("library.title")} action={() => go("library")} />
      <Button label={t("swatch.library")} action={() => go("swatches")} />
      <Button label={t("settings.title")} action={() => go("settings")} />
    </View>
  </>;

  const library = <>
    <Heading>{t("library.title")}</Heading>
    {state.library.plans.length === 0 ? <Body>{t("library.empty")}</Body> : null}
    {state.library.plans.map(entry => <Button key={entry.id} label={entry.comparison.name} action={() => {
      setSample(false);
      setPlan(entry);
      go("plan");
    }} />)}
    {state.library.plans.length > 0 ? <LibraryBanner allowed={runtime.consent.canRequestAds} /> : null}
  </>;

  const settings = <>
    <Heading>{t("settings.title")}</Heading>
    <Group>
      <Body>{t("settings.units")}</Body>
      <View style={common.row}>{(["cm", "in"] as const).map(unit =>
        <Button key={unit} label={unit} disabled={busy} selected={state.unit === unit} action={() => void changeSetting({ unit })} />)}</View>
      <Body>{t("settings.language")}</Body>
      <View style={common.row}>{Object.entries(LANGUAGE_NAMES).map(([code, label]) =>
        <Button key={code} label={label} disabled={busy} selected={state.locale === code}
          action={() => void changeSetting({ locale: code as SupportedLocale })} />)}</View>
    </Group>
    <Group>
      <Button label={t("settings.export")} disabled={busy} action={() => void provideFile()} />
      <Button label={t("settings.import")} disabled={busy} action={() => void restoreFile()} />
      {confirmDelete ? <>
        <Body>{t("settings.deletePrompt", { plans: state.library.plans.length, swatches: state.library.swatches.length })}</Body>
        <Button label={t("settings.confirmDelete")} disabled={busy} action={() => void removeData()} />
        <Button label={t("common.cancel")} disabled={busy} action={() => setConfirmDelete(false)} />
      </> : <Button label={t("settings.delete")} disabled={busy} action={() => setConfirmDelete(true)} />}
    </Group>
    <Group>
      {runtime.consent.isPrivacyOptionsRequired ? <Button label={t("settings.ads")} action={() => {
        void runtime.openPrivacyOptions().catch(() => setMessage({ key: "error.open", error: true }));
      }} /> : null}
      <Button label={t("settings.privacy")} action={() => {
        void Linking.openURL(PRIVACY).catch(() => setMessage({ key: "error.open", error: true }));
      }} />
    </Group>
  </>;

  const content: Record<Screen, React.ReactNode> = {
    home, library, settings,
    edit: state.draft && <DraftScreen key={state.draft.id} draft={state.draft} swatches={state.library.swatches}
      change={session.changeDraft} compare={value => openComparison(value, false)} addSwatch={() => openSwatch(undefined, true)} t={t} />,
    result: comparison && <ResultScreen key={comparison.id} comparison={comparison} unit={state.unit} locale={state.locale} t={t}
      sample={sample} confirm={selectSize} />,
    plan: plan && <PlanScreen plan={plan} unit={state.unit} locale={state.locale} t={t} sample={sample} saved={saved} busy={busy}
      action={() => {
        if (sample) openNew();
        else if (saved) {
          requestDraft(duplicateDraft(plan.comparison, state.unit, state.locale, state.library.swatches));
        } else void savePlan();
      }} />,
    swatches: <SwatchLibrary values={state.library.swatches} edit={openSwatch} add={() => openSwatch()} t={t} />,
    swatchEdit: <SwatchEditor key={editingSwatch?.id ?? "new"} existing={editingSwatch}
      construction={fromDraft ? state.draft?.construction ?? "round" : "round"}
      unit={state.unit} locale={state.locale} busy={busy} t={t} save={value => void saveSwatch(value)} />,
  };

  return <SafeAreaView style={[styles.root, { backgroundColor: palette.canvas }]}>
    <StatusBar style="auto" />
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.root}>
      {runtime.ready ? <ScrollView keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.page} key={screen} testID={`page-${screen}`}>
        {session.loadError ? <Group>
          <Body error>{t("error.load")}</Body>
          <Button label={t("common.retry")} action={() => void session.reload()} />
        </Group> : <>
          {screen !== "home" ? <View style={common.row}><Button disabled={busy} label={t("common.back")} action={back} /></View> : null}
          {session.writeError && !message ? <Group>
            <Body error>{t("error.save")}</Body>
            <Button label={t("common.retry")} action={() => void session.retryWrite()} />
          </Group> : null}
          {message ? <Body error={message.error}>{t(message.key)}</Body> : null}
          {replacement ? <Group>
            <Body>{t("draft.replacePrompt")}</Body>
            <Button label={t("draft.replace")} action={() => replaceDraft(replacement)} />
            <Button label={t("common.cancel")} action={() => setReplacement(null)} />
          </Group> : content[screen]}
        </>}
      </ScrollView> : <ActivityIndicator color={palette.accent} style={styles.root} accessibilityLabel={t("common.loading")} />}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  page: { width: "100%", maxWidth: 620, alignSelf: "center", paddingHorizontal: 16, paddingVertical: 20, gap: 15 },
});

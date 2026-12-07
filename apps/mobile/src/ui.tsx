import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View, useColorScheme, type TextInputProps } from "react-native";

export function usePalette() {
  const dark = useColorScheme() === "dark";
  return dark ? {
    canvas: "#142020", surface: "#1e2d2d", text: "#edf4f1", muted: "#b2c5bf",
    border: "#506761", accent: "#9ad8d5", onAccent: "#122828", wash: "#284342", danger: "#ffb6b0",
  } : {
    canvas: "#f2f5f1", surface: "#ffffff", text: "#182c2a", muted: "#49605c",
    border: "#a8beb7", accent: "#225e60", onAccent: "#ffffff", wash: "#e0eeee", danger: "#9e3029",
  };
}

export type Translate = (key: string, params?: Record<string, string | number>) => string;

export function Heading({ children }: { children: React.ReactNode }) {
  const c = usePalette();
  return <Text accessibilityRole="header" style={[styles.heading, { color: c.text }]}>{children}</Text>;
}

export function Group({ children }: { children: React.ReactNode }) {
  const c = usePalette();
  return <View style={[styles.group, { backgroundColor: c.surface, borderColor: c.border }]}>{children}</View>;
}

export function Body({ children, error = false }: { children: React.ReactNode; error?: boolean }) {
  const c = usePalette();
  return <Text accessibilityRole={error ? "alert" : undefined}
    style={[styles.body, { color: error ? c.danger : c.muted }]}>{children}</Text>;
}

export function Button({ label, action, primary = false, disabled = false, selected, testID }: {
  label: string; action: () => void; primary?: boolean; disabled?: boolean; selected?: boolean; testID?: string;
}) {
  const c = usePalette();
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled, selected }}
    onPress={action} disabled={disabled} testID={testID}
    style={({ pressed }) => [styles.button, {
      borderColor: primary || selected ? c.accent : c.border,
      backgroundColor: primary ? c.accent : selected || pressed ? c.wash : c.surface,
      opacity: disabled ? 0.55 : 1,
    }]}>
    <Text style={[styles.buttonLabel, { color: primary ? c.onAccent : c.text }]}>{label}</Text>
  </Pressable>;
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  const c = usePalette();
  return <View style={styles.field}>
    <Text style={[styles.label, { color: c.text }]}>{label}</Text>
    <TextInput accessibilityLabel={label} autoCorrect={false} maxLength={100}
      placeholderTextColor={c.muted}
      style={[styles.input, { borderColor: error ? c.danger : c.border, color: c.text, backgroundColor: c.surface }]} {...props} />
    {error ? <Body error>{error}</Body> : null}
  </View>;
}

export const styles = StyleSheet.create({
  heading: { fontSize: 30, fontWeight: "700", letterSpacing: -0.6 },
  body: { fontSize: 15, lineHeight: 22 },
  label: { fontWeight: "600", fontSize: 16 },
  button: { minHeight: 48, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1,
    borderRadius: 12, alignItems: "center", justifyContent: "center" },
  buttonLabel: { fontSize: 16, fontWeight: "600", textAlign: "center" },
  group: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 12 },
  field: { gap: 5, flexShrink: 1 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, minHeight: 48, fontSize: 16 },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  stretch: { flex: 1, minWidth: 95 },
});

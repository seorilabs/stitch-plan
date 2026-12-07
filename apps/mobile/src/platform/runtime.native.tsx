import React from "react";
import { AnchoredBanner, useAppBootstrap } from "@seorilabs/app-mobile-kit";
import { Directory, File, Paths } from "expo-file-system";
import { getDocumentAsync } from "expo-document-picker";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import { MAX_BACKUP_SIZE } from "@seorilabs/product-core";
import type { Hydrate, Runtime } from "./runtime-types";

export { detectDeviceLocale } from "@seorilabs/app-mobile-kit";

const BANNER_ONLY = { maxAppOpenPerDay: 0, minActionsBeforeInterstitial: Number.MAX_SAFE_INTEGER };
const BANNER_ID = process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID;

export function useRuntime(onHydrate: Hydrate): Runtime {
  return useAppBootstrap({ appSlug: "stitch-plan", dbName: "stitch-plan.db", adPolicy: BANNER_ONLY, onHydrate });
}

export function LibraryBanner({ allowed }: { allowed: boolean }) {
  return <AnchoredBanner canRequestAds={allowed} unitId={BANNER_ID} />;
}

export async function exportFile(raw: string) {
  if (!await isAvailableAsync()) throw new Error("Sharing unavailable");
  const folder = new Directory(Paths.cache, "stitch-plan-exports");
  folder.create({ idempotent: true });
  const now = Date.now();
  const oldest = now - 86_400_000;
  for (const entry of folder.list()) {
    if (!(entry instanceof File)) continue;
    const stamp = /^stitch-plan-([0-9]+)\.json$/.exec(entry.name)?.[1];
    if (stamp && Number(stamp) < oldest) entry.delete();
  }
  const file = new File(folder, `stitch-plan-${now}.json`);
  try {
    file.create();
    await file.write(raw);
    // A receiving Android app may open the shared URI after the chooser closes.
    await shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json" });
  } catch (error) {
    if (file.exists) file.delete();
    throw error;
  }
}

export async function importFile(): Promise<string | null> {
  const result = await getDocumentAsync({ type: ["application/json", "text/plain", "application/octet-stream"], copyToCacheDirectory: true });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;
  const file = new File(asset.uri);
  try {
    if (file.size > MAX_BACKUP_SIZE) throw new Error("Backup too large");
    return await file.text();
  } finally {
    if (file.exists && file.uri.startsWith(Paths.cache.uri)) file.delete();
  }
}

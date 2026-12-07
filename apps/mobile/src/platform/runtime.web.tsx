import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { MAX_BACKUP_SIZE, resolveSupportedLocale, type KeyValueStoragePort } from "@seorilabs/product-core";
import type { Hydrate, Runtime } from "./runtime-types";

const PREFIX = "stitch-plan:";
const storage: KeyValueStoragePort = {
  async getString(key) { return localStorage.getItem(PREFIX + key); },
  async setString(key, value) {
    if (__DEV__ && sessionStorage.getItem(PREFIX + "fail-next-save") === key) {
      sessionStorage.removeItem(PREFIX + "fail-next-save");
      throw new Error("Simulated storage error");
    }
    localStorage.setItem(PREFIX + key, value);
  },
  async deleteKey(key) { localStorage.removeItem(PREFIX + key); },
  async clearAll() {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX)) localStorage.removeItem(key);
    }
  },
};

export function detectDeviceLocale() {
  return resolveSupportedLocale(navigator.language);
}

export function useRuntime(onHydrate: Hydrate): Runtime {
  const hydrate = useRef(onHydrate);
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(() => __DEV__ && sessionStorage.getItem(PREFIX + "test-consent") === "granted");
  useEffect(() => {
    void hydrate.current(storage).finally(() => setReady(true));
  }, []);
  return { ready, storage, consent: { canRequestAds: allowed, isPrivacyOptionsRequired: __DEV__ },
    async openPrivacyOptions() { setAllowed(false); },
  };
}

export function LibraryBanner({ allowed }: { allowed: boolean }) {
  if (!allowed || !__DEV__) return null;
  return <View testID="library-test-banner" style={{ height: 50 }} />;
}

export async function exportFile(raw: string) {
  const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "stitch-plan-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function importFile(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("cancel", () => resolve(null), { once: true });
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      if (file.size > MAX_BACKUP_SIZE) return reject(new Error("Backup too large"));
      void file.text().then(resolve, reject);
    }, { once: true });
    input.click();
  });
}

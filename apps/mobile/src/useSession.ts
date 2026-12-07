import { useCallback, useRef, useState } from "react";
import { decodeBackup, emptyLibrary, resolveSupportedLocale,
  type KeyValueStoragePort, type Library, type SupportedLocale, type Unit } from "@seorilabs/product-core";
import { detectDeviceLocale, useRuntime } from "./platform/runtime";
import type { Draft } from "./forms";

const STORAGE_KEY = "workspace.v1";
export interface Session {
  library: Library;
  draft: Draft | null;
  unit: Unit;
  locale: SupportedLocale;
}

function initial(): Session {
  return { library: emptyLibrary(), draft: null, unit: "cm", locale: detectDeviceLocale() };
}

function restore(raw: string | null): Session {
  if (raw === null) return initial();
  const value = JSON.parse(raw) as Session;
  return {
    library: decodeBackup(JSON.stringify(value.library)),
    draft: value.draft,
    unit: value.unit === "in" ? "in" : "cm",
    locale: resolveSupportedLocale(value.locale),
  };
}

export function useSession() {
  const [state, setState] = useState(initial);
  const [loadError, setLoadError] = useState(false);
  const [writeError, setWriteError] = useState(false);
  const [busy, setBusy] = useState(false);
  const current = useRef(state);
  const writes = useRef(Promise.resolve());
  const saving = useRef(false);
  const revision = useRef(0);

  const replace = useCallback((next: Session) => {
    current.current = next;
    setState(next);
  }, []);
  const hydrate = useCallback(async (storage: KeyValueStoragePort) => {
    try {
      replace(restore(await storage.getString(STORAGE_KEY)));
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, [replace]);
  const runtime = useRuntime(hydrate);

  function enqueue(next: Session) {
    const token = ++revision.current;
    const write = writes.current.then(() => runtime.storage.setString(STORAGE_KEY, JSON.stringify(next)));
    writes.current = write.then(() => {
      if (token === revision.current) setWriteError(false);
    }, () => {
      if (token === revision.current) setWriteError(true);
    });
    return write;
  }

  function changeDraft(draft: Draft | null) {
    const next = { ...current.current, draft };
    replace(next);
    void enqueue(next).catch(() => undefined);
  }

  async function transact(work: (value: Session) => Promise<Session | null>) {
    if (saving.current) return false;
    saving.current = true;
    setBusy(true);
    try {
      const next = await work(current.current);
      if (!next) return false;
      if (next.library !== current.current.library) decodeBackup(JSON.stringify(next.library));
      await enqueue(next);
      replace(next);
      return true;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return { state, runtime, loadError, writeError, busy, changeDraft, transact,
    reload: () => hydrate(runtime.storage), retryWrite: () => enqueue(current.current).catch(() => undefined) };
}

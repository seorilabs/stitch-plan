import type { KeyValueStoragePort } from "@seorilabs/product-core";

export type Hydrate = (storage: KeyValueStoragePort) => Promise<void>;
export interface Runtime {
  ready: boolean;
  storage: KeyValueStoragePort;
  consent: { canRequestAds: boolean; isPrivacyOptionsRequired: boolean };
  openPrivacyOptions(): Promise<unknown>;
}

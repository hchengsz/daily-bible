import { create } from "zustand";

type State = { hydrated: boolean; revision: number };
export const useApiKeyStore = create<State>(() => ({ hydrated: true, revision: 0 }));
export async function loadApiKeys(): Promise<void> {}
export async function saveApiKeys(_draft?: unknown): Promise<void> {}
export async function getApiKeyHeaders(): Promise<Record<string, string>> { return {}; }

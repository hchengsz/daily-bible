import type { ReactNode } from "react";
import { useEffect } from "react";
import { loadTradition } from "./tradition-store";

export function TraditionGate({ children }: { children: ReactNode }) {
  useEffect(() => { void loadTradition(); }, []);
  return children;
}

import { useColorScheme as useRNColorScheme } from "react-native";
import { useAppearanceStore } from "@/src/features/appearance/appearance-store";

export function useColorScheme() {
  const systemColorScheme = useRNColorScheme();
  const darkModeEnabled = useAppearanceStore((state) => state.darkModeEnabled);
  const hasHydrated = useAppearanceStore((state) => state.hasHydrated);

  if (!hasHydrated) {
    return systemColorScheme === "dark" ? "dark" : "light";
  }

  return darkModeEnabled ? "dark" : "light";
}

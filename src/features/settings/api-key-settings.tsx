import { Text } from "react-native";

export function ApiKeySettings({ dark }: { dark: boolean }) {
  return <Text style={{ color: dark ? "#a5a5a5" : "#666", textAlign: "center", fontSize: 13 }}>
    Google Translate is configured by the app server.
  </Text>;
}

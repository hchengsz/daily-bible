import { MaterialIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getDateKey, hasReadingDayForDate } from "../reading/reading-plan-utils";
import { useDailyProgressStore } from "./daily-progress-store";

type Props = {
  date: Date;
  dark: boolean;
  task: "reading" | "catechism";
  onSelect: (date: Date) => void;
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function ProgressCalendar({ date, dark, task, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(date.getMonth());
  const today = new Date();
  const year = today.getFullYear();
  const todayKey = getDateKey(today);
  const completions = useDailyProgressStore(state => state.completions);
  const insets = useSafeAreaInsets();
  const firstWeekday = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const days = useMemo(() => Array.from({ length: count }, (_, i) => new Date(year, month, i + 1)), [year, month, count]);
  const color = dark ? "#f5f5f5" : "#17231c";
  const muted = dark ? "#aaa" : "#666";
  const isCompleted = (day: Date) => Boolean(completions[`${getDateKey(day)}:${task}`]);
  const available = (day: Date) => getDateKey(day) <= todayKey && (task !== "reading" || hasReadingDayForDate(day));

  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`Open ${task} progress calendar`} onPress={() => {
      setMonth(date.getFullYear() === year ? date.getMonth() : today.getMonth());
      setOpen(true);
    }} style={{ minWidth: 108, height: 31, alignItems: "center", justifyContent: "center", marginHorizontal: 2, flexDirection: "row", gap: 4, backgroundColor: dark ? "#242424" : "#e7e7e7" }}>
      <MaterialIcons name="calendar-month" size={15} color={color} />
      <Text style={{ color, fontSize: 15, fontWeight: "500" }}>{months[date.getMonth()]} {String(date.getDate()).padStart(2, "0")}</Text>
    </Pressable>
    <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
      <ScrollView style={{ flex: 1, backgroundColor: dark ? "#0c0c0c" : "#fff" }} contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24, paddingHorizontal: 20, gap: 20, maxWidth: 600, width: "100%", alignSelf: "center" }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text accessibilityRole="header" style={{ color, fontSize: 26, fontWeight: "700" }}>{task === "reading" ? "Reading" : "Catechism"} calendar</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close calendar" onPress={() => setOpen(false)} style={{ padding: 10 }}><MaterialIcons name="close" size={25} color={color} /></Pressable>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous month" disabled={month === 0} onPress={() => setMonth(m => m - 1)} style={{ padding: 10, opacity: month === 0 ? 0.3 : 1 }}><MaterialIcons name="chevron-left" size={28} color={color} /></Pressable>
          <Text style={{ color, fontSize: 20, fontWeight: "600" }}>{months[month]} {year}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Next month" disabled={month === 11} onPress={() => setMonth(m => m + 1)} style={{ padding: 10, opacity: month === 11 ? 0.3 : 1 }}><MaterialIcons name="chevron-right" size={28} color={color} /></Pressable>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {weekdays.map(day => <Text key={day} style={{ width: "14.2857%", textAlign: "center", color: muted, paddingVertical: 8, fontSize: 12 }}>{day}</Text>)}
          {Array.from({ length: firstWeekday }, (_, i) => <View key={`blank-${i}`} style={{ width: "14.2857%", height: 48 }} />)}
          {days.map(day => {
            const key = getDateKey(day);
            const done = isCompleted(day);
            const canSelect = available(day);
            const status = done ? "Completed" : canSelect ? "Not completed" : "Unavailable";
            return <View key={key} style={{ width: "14.2857%", height: 48, padding: 3 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={`${months[month]} ${day.getDate()}, ${year}, ${status}`} disabled={!canSelect} onPress={() => { onSelect(day); setOpen(false); }} style={{ flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: key === getDateKey(date) || key === todayKey ? 1 : 0, borderColor: muted, backgroundColor: done ? (dark ? "#19432a" : "#d9f1df") : canSelect ? (dark ? "#342624" : "#f9e7e1") : (dark ? "#171717" : "#f3f3f3") }}>
                <Text style={{ color: canSelect ? color : muted, fontWeight: done ? "700" : "500" }}>{day.getDate()}</Text>
              </Pressable>
            </View>;
          })}
        </View>
        <Text style={{ color: muted, lineHeight: 22 }}>Green: completed · Peach: not completed · Gray: upcoming or unavailable. Select a past day to read or finish it.</Text>
      </ScrollView>
    </Modal>
  </>;
}

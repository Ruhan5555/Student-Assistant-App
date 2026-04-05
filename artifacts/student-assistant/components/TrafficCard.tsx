import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { type TrafficData } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  traffic: TrafficData | undefined;
  area: string;
}

export function TrafficCard({ traffic, area }: Props) {
  const colors = useColors();

  if (!traffic) return null;

  const levelColor =
    traffic.level === "Heavy"
      ? colors.priorityHigh
      : traffic.level === "Medium"
        ? colors.priorityMedium
        : colors.priorityLow;

  const levelIcon =
    traffic.level === "Heavy"
      ? "traffic-cone"
      : traffic.level === "Medium"
        ? "car-clock"
        : "car-outline";

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: levelColor + "15", borderColor: levelColor + "30" },
      ]}
    >
      <View style={styles.header}>
        <Feather name="navigation" size={16} color={levelColor} />
        <Text style={[styles.label, { color: levelColor }]}>
          Traffic — {area}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.levelRow}>
          <MaterialCommunityIcons name={levelIcon as any} size={32} color={levelColor} />
          <View style={styles.levelInfo}>
            <Text style={[styles.levelText, { color: levelColor }]}>
              {traffic.level} Traffic
            </Text>
            <Text style={[styles.condition, { color: colors.mutedForeground }]}>
              {traffic.condition}
            </Text>
          </View>
        </View>

        {traffic.warning && (
          <View style={[styles.warning, { backgroundColor: colors.destructive + "15", borderColor: colors.destructive + "30" }]}>
            <Feather name="alert-triangle" size={14} color={colors.destructive} />
            <Text style={[styles.warningText, { color: colors.destructive }]}>
              {traffic.warning}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  content: {
    gap: 12,
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  levelInfo: {
    flex: 1,
  },
  levelText: {
    fontSize: 20,
    fontWeight: "700",
  },
  condition: {
    fontSize: 13,
    marginTop: 2,
  },
  warning: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  warningText: {
    fontSize: 13,
    fontWeight: "500",
    flex: 1,
  },
});

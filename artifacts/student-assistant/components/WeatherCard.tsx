import { Feather } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { type WeatherData } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  weather: WeatherData | undefined;
  loading?: boolean;
  area: string;
}

const weatherIconMap: Record<string, { icon: string; color: string }> = {
  "01d": { icon: "sun", color: "#F59E0B" },
  "01n": { icon: "moon", color: "#6366F1" },
  "02d": { icon: "cloud", color: "#F59E0B" },
  "02n": { icon: "cloud", color: "#6B7AAB" },
  "03d": { icon: "cloud", color: "#9CA3AF" },
  "03n": { icon: "cloud", color: "#9CA3AF" },
  "04d": { icon: "cloud", color: "#6B7280" },
  "04n": { icon: "cloud", color: "#6B7280" },
  "09d": { icon: "cloud-drizzle", color: "#3B82F6" },
  "09n": { icon: "cloud-drizzle", color: "#3B82F6" },
  "10d": { icon: "cloud-rain", color: "#3B82F6" },
  "10n": { icon: "cloud-rain", color: "#3B82F6" },
  "11d": { icon: "cloud-lightning", color: "#8B5CF6" },
  "11n": { icon: "cloud-lightning", color: "#8B5CF6" },
  "13d": { icon: "cloud-snow", color: "#93C5FD" },
  "13n": { icon: "cloud-snow", color: "#93C5FD" },
};

export function WeatherCard({ weather, loading, area }: Props) {
  const colors = useColors();

  const iconInfo = weather
    ? weatherIconMap[weather.icon] ?? { icon: "sun", color: "#F59E0B" }
    : { icon: "sun", color: "#F59E0B" };

  return (
    <View style={[styles.card, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
      <View style={styles.header}>
        <Feather name="cloud" size={16} color={colors.primary} />
        <Text style={[styles.label, { color: colors.primary }]}>Weather — {area}</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 12 }} />
      ) : weather ? (
        <View style={styles.content}>
          <View style={styles.main}>
            <Feather
              name={iconInfo.icon as any}
              size={40}
              color={iconInfo.color}
            />
            <View>
              <Text style={[styles.temp, { color: colors.foreground }]}>
                {weather.temperature}°C
              </Text>
              <Text style={[styles.condition, { color: colors.mutedForeground }]}>
                {weather.condition}
              </Text>
            </View>
          </View>
          <View style={styles.details}>
            <View style={styles.detailItem}>
              <Feather name="droplet" size={14} color={colors.info} />
              <Text style={[styles.detailText, { color: colors.mutedForeground }]}>
                {weather.humidity}% humidity
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Feather name="thermometer" size={14} color={colors.warning} />
              <Text style={[styles.detailText, { color: colors.mutedForeground }]}>
                Feels {weather.feelsLike}°C
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <Text style={[styles.noData, { color: colors.mutedForeground }]}>
          Unable to fetch weather
        </Text>
      )}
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
  main: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  temp: {
    fontSize: 32,
    fontWeight: "700",
  },
  condition: {
    fontSize: 14,
    marginTop: 2,
  },
  details: {
    flexDirection: "row",
    gap: 16,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 13,
  },
  noData: {
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 8,
  },
});

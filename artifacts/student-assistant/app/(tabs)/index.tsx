import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TaskCard } from "@/components/TaskCard";
import { TaskFormModal } from "@/components/TaskFormModal";
import { type StudyTask, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type FilterType = "All" | "High" | "Medium" | "Low";

export default function TaskListScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { tasks, taskCount, selectedArea, fetchWeather } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [filter, setFilter] = useState<FilterType>("All");

  useEffect(() => {
    fetchWeather(selectedArea);
  }, [selectedArea]);

  const filteredTasks =
    filter === "All" ? tasks : tasks.filter((t) => t.priority === filter);

  const handleEdit = (task: StudyTask) => {
    setEditingTask(task);
    setModalVisible(true);
  };

  const handleAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEditingTask(null);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingTask(null);
  };

  const FILTER_OPTIONS: FilterType[] = ["All", "High", "Medium", "Low"];

  const topPad =
    Platform.OS === "web" ? insets.top + 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.primary,
            paddingTop: topPad + 12,
          },
        ]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerGreeting}>Study Planner</Text>
            <Text style={styles.headerSub}>
              {taskCount} {taskCount === 1 ? "task" : "tasks"} · {selectedArea}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleAdd}
            style={styles.addBtn}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          {FILTER_OPTIONS.map((f) => {
            const isActive = filter === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isActive
                      ? "#fff"
                      : "rgba(255,255,255,0.2)",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: isActive ? colors.primary : "#fff" },
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          filteredTasks.length === 0 && styles.emptyList,
          { paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 20 },
        ]}
        scrollEnabled={filteredTasks.length > 0}
        renderItem={({ item }) => (
          <TaskCard task={item} onEdit={handleEdit} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="book-open" size={52} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No Study Tasks
            </Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Tap the + button to add your first task
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <TaskFormModal
        visible={modalVisible}
        onClose={handleCloseModal}
        editingTask={editingTask}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerGreeting: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
  },
  headerSub: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
  },
  list: {
    paddingTop: 12,
  },
  emptyList: {
    flex: 1,
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 8,
  },
  emptySub: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
});

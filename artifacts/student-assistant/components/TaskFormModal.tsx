import { Feather, MaterialIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { type Priority, type StudyTask, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  visible: boolean;
  onClose: () => void;
  editingTask?: StudyTask | null;
}

const PRIORITY_OPTIONS: Priority[] = ["High", "Medium", "Low"];
const AREA_OPTIONS = [
  "DHA",
  "Gulshan",
  "Nazimabad",
  "Clifton",
  "PECHS",
  "Korangi",
  "Malir",
  "Saddar",
  "Other",
];

export function TaskFormModal({ visible, onClose, editingTask }: Props) {
  const colors = useColors();
  const { addTask, editTask } = useApp();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [dueDate, setDueDate] = useState(new Date());
  const [locationArea, setLocationArea] = useState("Gulshan");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showAreaPicker, setShowAreaPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      if (editingTask) {
        setTitle(editingTask.title);
        setSubject(editingTask.subject);
        setPriority(editingTask.priority);
        setDueDate(new Date(editingTask.dueDate));
        setLocationArea(editingTask.locationArea);
      } else {
        setTitle("");
        setSubject("");
        setPriority("Medium");
        setDueDate(new Date());
        setLocationArea("Gulshan");
      }
    }
  }, [visible, editingTask]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Missing Info", "Please enter a task title.");
      return;
    }
    if (!subject.trim()) {
      Alert.alert("Missing Info", "Please enter a subject.");
      return;
    }
    setSaving(true);
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const taskData = {
        title: title.trim(),
        subject: subject.trim(),
        priority,
        dueDate: dueDate.toISOString(),
        locationArea,
      };
      if (editingTask) {
        await editTask(editingTask.id, taskData);
      } else {
        await addTask(taskData);
      }
      onClose();
    } catch {
      Alert.alert("Error", "Failed to save task.");
    } finally {
      setSaving(false);
    }
  };

  const priorityColor =
    priority === "High"
      ? colors.priorityHigh
      : priority === "Medium"
        ? colors.priorityMedium
        : colors.priorityLow;

  const formattedDate = dueDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
              <Feather name="x" size={24} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>
              {editingTask ? "Edit Task" : "New Task"}
            </Text>
            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
                {saving ? "Saving..." : "Save"}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.section}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                TASK TITLE
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Study Chapter 5"
                placeholderTextColor={colors.mutedForeground}
                style={[
                  styles.input,
                  { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
                ]}
                returnKeyType="next"
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                SUBJECT / COURSE
              </Text>
              <TextInput
                value={subject}
                onChangeText={setSubject}
                placeholder="e.g. Computer Science"
                placeholderTextColor={colors.mutedForeground}
                style={[
                  styles.input,
                  { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
                ]}
                returnKeyType="done"
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                PRIORITY
              </Text>
              <View style={styles.priorityRow}>
                {PRIORITY_OPTIONS.map((p) => {
                  const pColor =
                    p === "High"
                      ? colors.priorityHigh
                      : p === "Medium"
                        ? colors.priorityMedium
                        : colors.priorityLow;
                  const isSelected = priority === p;
                  return (
                    <TouchableOpacity
                      key={p}
                      onPress={() => setPriority(p)}
                      style={[
                        styles.priorityOption,
                        {
                          borderColor: pColor,
                          backgroundColor: isSelected ? pColor : "transparent",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.priorityOptionText,
                          { color: isSelected ? "#fff" : pColor },
                        ]}
                      >
                        {p}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                DUE DATE
              </Text>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                style={[
                  styles.pickerBtn,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Feather name="calendar" size={18} color={colors.primary} />
                <Text style={[styles.pickerBtnText, { color: colors.foreground }]}>
                  {formattedDate}
                </Text>
                <Feather name="chevron-down" size={18} color={colors.mutedForeground} />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={dueDate}
                  mode="date"
                  display={Platform.OS === "ios" ? "inline" : "default"}
                  onChange={(_, date) => {
                    setShowDatePicker(Platform.OS === "ios");
                    if (date) setDueDate(date);
                  }}
                  minimumDate={new Date()}
                  themeVariant="light"
                />
              )}
            </View>

            <View style={styles.section}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                LOCATION AREA
              </Text>
              <TouchableOpacity
                onPress={() => setShowAreaPicker(!showAreaPicker)}
                style={[
                  styles.pickerBtn,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Feather name="map-pin" size={18} color={colors.primary} />
                <Text style={[styles.pickerBtnText, { color: colors.foreground }]}>
                  {locationArea}
                </Text>
                <Feather
                  name={showAreaPicker ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={colors.mutedForeground}
                />
              </TouchableOpacity>

              {showAreaPicker && (
                <View
                  style={[
                    styles.dropdown,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  {AREA_OPTIONS.map((area) => (
                    <Pressable
                      key={area}
                      onPress={() => {
                        setLocationArea(area);
                        setShowAreaPicker(false);
                      }}
                      style={({ pressed }) => [
                        styles.dropdownItem,
                        {
                          backgroundColor:
                            area === locationArea
                              ? colors.primary + "15"
                              : pressed
                                ? colors.muted
                                : "transparent",
                          borderBottomColor: colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          {
                            color:
                              area === locationArea
                                ? colors.primary
                                : colors.foreground,
                            fontWeight: area === locationArea ? "600" : "400",
                          },
                        ]}
                      >
                        {area}
                      </Text>
                      {area === locationArea && (
                        <MaterialIcons
                          name="check"
                          size={18}
                          color={colors.primary}
                        />
                      )}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "web" ? 67 : 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerBtn: {
    padding: 4,
    width: 40,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 20,
    paddingBottom: Platform.OS === "web" ? 54 : 32,
  },
  section: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
  },
  priorityRow: {
    flexDirection: "row",
    gap: 10,
  },
  priorityOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
  },
  priorityOptionText: {
    fontSize: 14,
    fontWeight: "600",
  },
  pickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  pickerBtnText: {
    flex: 1,
    fontSize: 15,
  },
  dropdown: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 0.5,
  },
  dropdownItemText: {
    fontSize: 15,
  },
});

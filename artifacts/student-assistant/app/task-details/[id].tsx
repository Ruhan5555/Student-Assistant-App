import { Feather, MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TrafficCard } from "@/components/TrafficCard";
import { WeatherCard } from "@/components/WeatherCard";
import { TaskFormModal } from "@/components/TaskFormModal";
import { type StudyTask, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function TaskDetailsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    tasks,
    weatherData,
    trafficData,
    fetchWeather,
    fetchTraffic,
    editTask,
    deleteTask,
  } = useApp();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [cameraModalVisible, setCameraModalVisible] = useState(false);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<"front" | "back">("back");

  const task = tasks.find((t) => t.id === id) as StudyTask | undefined;
  const weather = task ? weatherData[task.locationArea] : undefined;
  const traffic = task ? trafficData[task.locationArea] : undefined;

  const topPad = Platform.OS === "web" ? insets.top + 67 : insets.top;

  const loadData = useCallback(async () => {
    if (!task) return;
    setLoadingWeather(true);
    await Promise.all([
      fetchWeather(task.locationArea),
      fetchTraffic(task.locationArea),
    ]);
    setLoadingWeather(false);
  }, [task?.locationArea]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Feather name="alert-circle" size={48} color={colors.mutedForeground} />
          <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>
            Task not found
          </Text>
        </View>
      </View>
    );
  }

  const priorityColor =
    task.priority === "High"
      ? colors.priorityHigh
      : task.priority === "Medium"
        ? colors.priorityMedium
        : colors.priorityLow;

  const dueDate = new Date(task.dueDate);
  const formattedDate = dueDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const isOverdue = dueDate < new Date();

  const handleDelete = () => {
    Alert.alert("Delete Task", `Are you sure you want to delete "${task.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteTask(task.id);
          router.back();
        },
      },
    ]);
  };

  const handleOpenCamera = async () => {
    if (Platform.OS === "web") {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        await editTask(task.id, { imageUri: result.assets[0].uri });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      return;
    }

    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        Alert.alert(
          "Camera Permission",
          "Camera access is required to take task photos.",
          [{ text: "OK" }]
        );
        return;
      }
    }
    setCameraModalVisible(true);
  };

  const handleTakePhoto = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (photo) {
        setCameraModalVisible(false);
        await editTask(task.id, { imageUri: photo.uri });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch {
      Alert.alert("Error", "Failed to take photo.");
    }
  };

  const handleRemoveImage = () => {
    Alert.alert("Remove Photo", "Remove this photo?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => editTask(task.id, { imageUri: undefined }),
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.primary, paddingTop: topPad + 12 },
        ]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.iconBtn}
          >
            <Feather name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Task Details
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setEditModalVisible(true)}
              style={styles.iconBtn}
            >
              <Feather name="edit-2" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
              <MaterialIcons name="delete-outline" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.taskCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.taskCardHeader}>
            <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />
            <View style={[styles.priorityBadge, { backgroundColor: priorityColor + "20", borderColor: priorityColor }]}>
              <Text style={[styles.priorityText, { color: priorityColor }]}>
                {task.priority} Priority
              </Text>
            </View>
          </View>

          <Text style={[styles.taskTitle, { color: colors.foreground }]}>
            {task.title}
          </Text>

          <View style={styles.taskMeta}>
            <View style={styles.metaItem}>
              <Feather name="book" size={15} color={colors.primary} />
              <Text style={[styles.metaText, { color: colors.foreground }]}>
                {task.subject}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Feather name="map-pin" size={15} color={colors.primary} />
              <Text style={[styles.metaText, { color: colors.foreground }]}>
                {task.locationArea}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Feather
                name="calendar"
                size={15}
                color={isOverdue ? colors.destructive : colors.primary}
              />
              <Text
                style={[
                  styles.metaText,
                  { color: isOverdue ? colors.destructive : colors.foreground },
                ]}
              >
                {formattedDate}
                {isOverdue ? " (Overdue)" : ""}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.photoSection}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Task Photo
          </Text>
          {task.imageUri ? (
            <View style={styles.photoContainer}>
              <Image source={{ uri: task.imageUri }} style={styles.taskPhoto} />
              <TouchableOpacity
                onPress={handleRemoveImage}
                style={[styles.removePhotoBtn, { backgroundColor: colors.destructive }]}
              >
                <Feather name="x" size={16} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleOpenCamera}
                style={[styles.changePhotoBtn, { backgroundColor: colors.primary }]}
              >
                <Feather name="camera" size={14} color="#fff" />
                <Text style={styles.changePhotoBtnText}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={handleOpenCamera}
              style={[
                styles.cameraPrompt,
                { backgroundColor: colors.secondary, borderColor: colors.border },
              ]}
            >
              <Feather name="camera" size={28} color={colors.primary} />
              <Text style={[styles.cameraPromptTitle, { color: colors.foreground }]}>
                Add a Photo
              </Text>
              <Text style={[styles.cameraPromptSub, { color: colors.mutedForeground }]}>
                Capture notes or the study location
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <WeatherCard weather={weather} loading={loadingWeather} area={task.locationArea} />
        <TrafficCard traffic={traffic} area={task.locationArea} />
      </ScrollView>

      <TaskFormModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        editingTask={task}
      />

      <Modal
        visible={cameraModalVisible}
        animationType="slide"
        onRequestClose={() => setCameraModalVisible(false)}
      >
        <View style={[styles.cameraContainer, { backgroundColor: "#000" }]}>
          {permission?.granted ? (
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing={facing}
            >
              <View style={[styles.cameraTopBar, { paddingTop: topPad + 12 }]}>
                <TouchableOpacity
                  onPress={() => setCameraModalVisible(false)}
                  style={styles.cameraIconBtn}
                >
                  <Feather name="x" size={26} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setFacing(f => f === "back" ? "front" : "back")}
                  style={styles.cameraIconBtn}
                >
                  <Feather name="refresh-cw" size={22} color="#fff" />
                </TouchableOpacity>
              </View>

              <View style={[styles.cameraBottomBar, { paddingBottom: insets.bottom + 24 }]}>
                <TouchableOpacity
                  onPress={handleTakePhoto}
                  style={styles.captureBtn}
                  activeOpacity={0.85}
                >
                  <View style={styles.captureBtnInner} />
                </TouchableOpacity>
              </View>
            </CameraView>
          ) : (
            <View style={styles.permissionView}>
              <Feather name="camera-off" size={48} color="#fff" />
              <Text style={styles.permissionText}>Camera permission needed</Text>
              <TouchableOpacity
                onPress={requestPermission}
                style={[styles.permissionBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>
                  Grant Permission
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backBtn: {
    padding: 16,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: {
    fontSize: 16,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    marginHorizontal: 8,
  },
  headerActions: {
    flexDirection: "row",
    gap: 4,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  taskCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
  },
  taskCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  priorityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: "600",
  },
  taskTitle: {
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
    marginBottom: 14,
  },
  taskMeta: {
    gap: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  metaText: {
    fontSize: 15,
  },
  photoSection: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  photoContainer: {
    position: "relative",
  },
  taskPhoto: {
    width: "100%",
    height: 220,
    borderRadius: 14,
  },
  removePhotoBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  changePhotoBtn: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  changePhotoBtnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  cameraPrompt: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    padding: 32,
    gap: 8,
  },
  cameraPromptTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 4,
  },
  cameraPromptSub: {
    fontSize: 13,
    textAlign: "center",
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
    justifyContent: "space-between",
  },
  cameraTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  cameraIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBottomBar: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  captureBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  captureBtnInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#fff",
  },
  permissionView: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  permissionText: {
    color: "#fff",
    fontSize: 16,
  },
  permissionBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
});

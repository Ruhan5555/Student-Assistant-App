import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Priority = "High" | "Medium" | "Low";

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  priority: Priority;
  dueDate: string;
  locationArea: string;
  imageUri?: string;
  createdAt: string;
}

export interface WeatherData {
  temperature: number;
  condition: string;
  city: string;
  icon: string;
  humidity: number;
  feelsLike: number;
}

export interface TrafficData {
  level: "Low" | "Medium" | "Heavy";
  condition: string;
  warning?: string;
}

interface AppContextValue {
  tasks: StudyTask[];
  selectedArea: string;
  weatherData: Record<string, WeatherData>;
  trafficData: Record<string, TrafficData>;
  taskCount: number;
  addTask: (task: Omit<StudyTask, "id" | "createdAt">) => Promise<void>;
  editTask: (id: string, task: Partial<StudyTask>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  setSelectedArea: (area: string) => void;
  fetchWeather: (area: string) => Promise<void>;
  fetchTraffic: (area: string) => Promise<void>;
}

const TASKS_STORAGE_KEY = "@student_assistant_tasks";

const AppContext = createContext<AppContextValue | null>(null);

const OPEN_WEATHER_API_KEY = "bd5e378503939ddaee76f12ad7a97608";

const MOCK_TRAFFIC: Record<string, TrafficData> = {
  DHA: {
    level: "Heavy",
    condition: "Major congestion on main roads",
    warning: "Allow extra 30-45 min for travel",
  },
  Gulshan: {
    level: "Medium",
    condition: "Moderate traffic, some slowdowns",
    warning: undefined,
  },
  Nazimabad: {
    level: "Low",
    condition: "Roads clear, smooth travel",
    warning: undefined,
  },
  Clifton: {
    level: "Heavy",
    condition: "Heavy traffic near beach area",
    warning: "Avoid peak hours 5-8 PM",
  },
  PECHS: {
    level: "Medium",
    condition: "Moderate flow on main boulevard",
    warning: undefined,
  },
  Korangi: {
    level: "Low",
    condition: "Light traffic, good conditions",
    warning: undefined,
  },
  Malir: {
    level: "Low",
    condition: "Roads clear",
    warning: undefined,
  },
  Saddar: {
    level: "Heavy",
    condition: "Heavy commercial traffic",
    warning: "Street parking causing delays",
  },
};

function getTrafficForArea(area: string): TrafficData {
  const key = Object.keys(MOCK_TRAFFIC).find(
    (k) => k.toLowerCase() === area.toLowerCase()
  );
  if (key) return MOCK_TRAFFIC[key];
  const levels: Array<"Low" | "Medium" | "Heavy"> = ["Low", "Medium", "Heavy"];
  const level = levels[Math.floor(Math.random() * levels.length)];
  return {
    level,
    condition:
      level === "Heavy"
        ? "Heavy congestion reported"
        : level === "Medium"
          ? "Moderate traffic conditions"
          : "Light traffic, clear roads",
    warning:
      level === "Heavy" ? "Plan extra travel time" : undefined,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>("Gulshan");
  const [weatherData, setWeatherData] = useState<Record<string, WeatherData>>(
    {}
  );
  const [trafficData, setTrafficData] = useState<Record<string, TrafficData>>(
    {}
  );

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const stored = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
      if (stored) {
        setTasks(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  };

  const saveTasks = async (updatedTasks: StudyTask[]) => {
    try {
      await AsyncStorage.setItem(
        TASKS_STORAGE_KEY,
        JSON.stringify(updatedTasks)
      );
    } catch {
      // ignore
    }
  };

  const addTask = useCallback(
    async (task: Omit<StudyTask, "id" | "createdAt">) => {
      const newTask: StudyTask = {
        ...task,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
      };
      const updated = [...tasks, newTask];
      setTasks(updated);
      await saveTasks(updated);
    },
    [tasks]
  );

  const editTask = useCallback(
    async (id: string, updates: Partial<StudyTask>) => {
      const updated = tasks.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      );
      setTasks(updated);
      await saveTasks(updated);
    },
    [tasks]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const updated = tasks.filter((t) => t.id !== id);
      setTasks(updated);
      await saveTasks(updated);
    },
    [tasks]
  );

  const fetchWeather = useCallback(
    async (area: string) => {
      if (weatherData[area]) return;
      try {
        const cityMap: Record<string, string> = {
          DHA: "Karachi",
          Gulshan: "Karachi",
          Nazimabad: "Karachi",
          Clifton: "Karachi",
          PECHS: "Karachi",
          Korangi: "Karachi",
          Malir: "Karachi",
          Saddar: "Karachi",
        };
        const city = cityMap[area] || area;
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPEN_WEATHER_API_KEY}&units=metric`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        const weather: WeatherData = {
          temperature: Math.round(data.main.temp),
          condition: data.weather[0].description
            .split(" ")
            .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
          city: area,
          icon: data.weather[0].icon,
          humidity: data.main.humidity,
          feelsLike: Math.round(data.main.feels_like),
        };
        setWeatherData((prev) => ({ ...prev, [area]: weather }));
      } catch {
        const fallback: WeatherData = {
          temperature: 28 + Math.floor(Math.random() * 8),
          condition: ["Partly Cloudy", "Sunny", "Clear Sky", "Humid"][
            Math.floor(Math.random() * 4)
          ],
          city: area,
          icon: "01d",
          humidity: 65 + Math.floor(Math.random() * 20),
          feelsLike: 30 + Math.floor(Math.random() * 5),
        };
        setWeatherData((prev) => ({ ...prev, [area]: fallback }));
      }
    },
    [weatherData]
  );

  const fetchTraffic = useCallback(
    async (area: string) => {
      if (trafficData[area]) return;
      const traffic = getTrafficForArea(area);
      setTrafficData((prev) => ({ ...prev, [area]: traffic }));
    },
    [trafficData]
  );

  const value = useMemo(
    () => ({
      tasks,
      selectedArea,
      weatherData,
      trafficData,
      taskCount: tasks.length,
      addTask,
      editTask,
      deleteTask,
      setSelectedArea,
      fetchWeather,
      fetchTraffic,
    }),
    [
      tasks,
      selectedArea,
      weatherData,
      trafficData,
      addTask,
      editTask,
      deleteTask,
      fetchWeather,
      fetchTraffic,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

import { deletePhoto, savePhoto } from '@/app/services/file-photo-service';
import { getCurrentLocation } from '@/app/services/location-service';
import { Task } from '@/app/types/Task';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './auth-context';

interface TaskContextProps {
  tasks: Task[];
  loading: boolean;
  addTask: (title: string, photoUri: string | null) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  isReady: boolean;
}

const TaskContext = createContext<TaskContextProps | undefined>(undefined);
const ASYNC_STORAGE_KEY = '@MyApp:Tasks';

export default function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const { userEmail } = useAuth();

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem(ASYNC_STORAGE_KEY);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (e) {
      console.error('Error cargando tareas:', e);
    } finally {
      setLoading(false);
      setIsReady(true);
    }
  };

  const saveTasks = async (updatedTasks: Task[]) => {
    try {
      await AsyncStorage.setItem(ASYNC_STORAGE_KEY, JSON.stringify(updatedTasks));
      setTasks(updatedTasks);
    } catch (e) {
      console.error('Error guardando tareas:', e);
    }
  };
  
  useEffect(() => {
    loadTasks();
  }, []);
  
  const addTask = async (title: string, tempPhotoUri: string | null) => {
    if (!userEmail) return;

    let photoUri = '';
    let location = { latitude: 0, longitude: 0 };

    if (tempPhotoUri) {
        photoUri = await savePhoto(tempPhotoUri);
    }

    const locData = await getCurrentLocation();
    if (locData) {
        location = locData;
    }
    
    const newTask: Task = {
      id: Date.now().toString(),
      userId: userEmail,
      title: title,
      isCompleted: false,
      photoUri: photoUri,
      latitude: location.latitude,
      longitude: location.longitude,
      createdAt: new Date().toISOString(),
    };

    const updatedTasks = [...tasks, newTask];
    await saveTasks(updatedTasks);
  };
  
  const deleteTask = async (id: string) => {
    const taskToDelete = tasks.find(task => task.id === id);
    if (taskToDelete && taskToDelete.photoUri) {
        await deletePhoto(taskToDelete.photoUri);
    }

    const updatedTasks = tasks.filter(task => task.id !== id);
    await saveTasks(updatedTasks);
  };

  const toggleTask = async (id: string) => {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, isCompleted: !task.isCompleted } : task
    );
    await saveTasks(updatedTasks);
  };

  const userTasks = tasks.filter(task => task.userId === userEmail);

  const value: TaskContextProps = {
    tasks: userTasks,
    loading,
    addTask,
    deleteTask,
    toggleTask,
    isReady,
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
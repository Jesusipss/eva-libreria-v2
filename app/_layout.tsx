import AuthProvider, { useAuth } from '@/components/contex/auth-context';
import TaskProvider from '@/components/contex/task-context';
import { Redirect, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <AuthProvider>
      <TaskProvider> 
        <AuthFlow /> 
        <StatusBar style="auto" />
      </TaskProvider>
    </AuthProvider>
  );
}

function AuthFlow() {
  const { isAuthenticated } = useAuth();
  const pathname = usePathname();
  
  if (!isAuthenticated && pathname !== '/login') {
    return <Redirect href="/login" />;
  }
  
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="create-task" options={{ title: 'Nueva Tarea' }} />
      <Stack.Screen name="login" options={{ title: 'Login', headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
    </Stack>
  );
}
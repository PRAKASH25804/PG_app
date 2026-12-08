import React, { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '../context/AppContext';

function RootNavigator() {
  const { theme, ready } = useApp();
  const lastNotificationResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as
        | { type?: string; pgId?: string }
        | undefined;
      if (data?.type === 'new_pg' && data.pgId) {
        router.push(`/pg/${data.pgId}`);
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!ready || !lastNotificationResponse) return;
    const data = lastNotificationResponse.notification.request.content.data as
      | { type?: string; pgId?: string }
      | undefined;
    if (data?.type === 'new_pg' && data.pgId) {
      router.push(`/pg/${data.pgId}`);
    }
  }, [ready, lastNotificationResponse]);

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(user)" />
        <Stack.Screen name="(owner)" />
        <Stack.Screen name="pg/[id]" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigator />
    </AppProvider>
  );
}

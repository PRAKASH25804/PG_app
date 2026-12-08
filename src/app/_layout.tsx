import React, { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '../context/AppContext';
import { getNotificationsModule } from '../services/notificationService';

function RootNavigator() {
  const { theme, ready } = useApp();

  useEffect(() => {
    const Notifications = getNotificationsModule();
    if (!Notifications) return;

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as
        | { type?: string; pgId?: string }
        | undefined;
      if (data?.type === 'new_pg' && data.pgId) {
        router.push(`/pg/${data.pgId}`);
      }
    });

    if (ready && typeof Notifications.getLastNotificationResponseAsync === 'function') {
      Notifications.getLastNotificationResponseAsync()
        .then((response) => {
          const data = response?.notification.request.content.data as
            | { type?: string; pgId?: string }
            | undefined;
          if (data?.type === 'new_pg' && data.pgId) {
            router.push(`/pg/${data.pgId}`);
          }
        })
        .catch(() => undefined);
    }

    return () => sub.remove();
  }, [ready]);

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

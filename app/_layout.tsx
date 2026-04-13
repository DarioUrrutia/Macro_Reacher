import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { useDatabase } from '../src/hooks/useDatabase';
import { COLORS } from '../src/constants/theme';

export default function RootLayout() {
  const { isReady, error } = useDatabase();

  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.white },
          headerTintColor: COLORS.primary,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ title: 'Configuración Inicial', headerBackVisible: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="registrar-comida" options={{ title: 'Registrar Comida', presentation: 'modal' }} />
        <Stack.Screen name="seleccionar-producto" options={{ title: 'Seleccionar Producto', presentation: 'modal' }} />
        <Stack.Screen name="detalle-comida" options={{ title: 'Detalle de Comida' }} />
        <Stack.Screen name="detalle-producto" options={{ title: 'Detalle del Producto' }} />
      </Stack>
    </>
  );
}

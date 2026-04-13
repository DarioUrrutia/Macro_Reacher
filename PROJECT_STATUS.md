# MacroReacher - Estado del proyecto (2026-04-13)

## Qué es
App móvil personal (React Native + Expo) para controlar macronutrientes y alcanzar un objetivo de grasa corporal. Usa SQLite local, GPT-4o para escanear etiquetas y estimar alimentos, y Whisper para voz.

## Stack
- Expo SDK 54, expo-router, expo-sqlite, expo-camera, expo-image-picker, expo-audio
- OpenAI GPT-4o (escaneo etiquetas + estimación nutricional) + Whisper (transcripción de voz)
- API key en `.env` como `EXPO_PUBLIC_OPENAI_API_KEY`
- Cuenta Expo: `daizurma` / proyecto: `@daizurma/MacroReacher`

## Lo que se hizo (sesión 12-13 abril 2026)

### 1. Reconocimiento de voz arreglado
- `expo-speech-recognition` NO funciona en Expo Go (requiere build nativo)
- Se hizo opcional con try/catch para que no crashee
- Se implementó voz con **expo-audio + OpenAI Whisper**: graba audio, lo envía a Whisper API, devuelve texto
- Botón "Dictar por voz" en dashboard graba directo y transcribe

### 2. Objetivo por opciones (no número)
- Reemplazado input numérico de déficit por botones seleccionables:
  - Déficit agresivo (-25% TDEE)
  - Déficit moderado (-15% TDEE) ← default
  - Mantenimiento (0%)
  - Volumen lean (+10%)
  - Volumen agresivo (+25%)
- `objetivo_deficit` en DB ahora guarda porcentaje, no kcal absolutas
- TDEE calcula: `targetCalories = tdee * (1 + objetivo_deficit / 100)`

### 3. API key automática
- Eliminado campo de API key del onboarding y perfil
- Se lee automáticamente del `.env`

### 4. Tipo de comida opcional
- Ya no obliga a elegir desayuno/almuerzo/etc antes de registrar
- Registro va directo a búsqueda de alimento
- Tipo de comida aparece como chips opcionales al final (se puede omitir)
- Tipos disponibles: Desayuno, 2da Comida, Almuerzo, Post-entreno

### 5. Galería de fotos
- En pantalla escanear: botón "Galería" junto al botón de captura
- Permite subir fotos existentes además de tomar nuevas

### 6. Dashboard mejorado
- Card "Objetivos del día" con calorías consumidas/restantes y anillo
- Dos botones CTA llamativos: "Escribir comida" (azul) y "Dictar por voz" (rojo)
- Escribir comida abre panel inline con búsqueda y quick-add (+)
- Dictar por voz graba audio → Whisper → texto → búsqueda automática
- Si producto no existe: botón "Buscar valores de X" estima con IA y guarda
- Productos estimados quedan guardados para futuras búsquedas

### 7. Objetivo de grasa corporal
- Campos nuevos en perfil y onboarding: grasa corporal actual % y objetivo %
- BodyGoalCard en dashboard: grasa actual vs objetivo, peso actual vs objetivo, masa magra, timeline estimado
- Déficit recomendado basado en el objetivo seleccionado (no genérico)
- Timeline en semanas/meses calculado con el déficit real del usuario

### 8. Build APK
- Configurado EAS build con perfil "preview" (genera APK)
- Package: `com.daizurma.macroreacher`
- Build lanzado la noche del 12 abril — revisar en expo.dev > Builds

## Pendiente / próximos pasos
- **Descargar e instalar APK** desde expo.dev > MacroReacher > Builds
- **Probar voz nativa** (expo-speech-recognition debería funcionar en el APK nativo)
- **Probar flujo completo**: registrar comida por texto, por voz, escanear etiqueta, subir de galería
- **Ajustar porciones**: el quick-add agrega 1 porción automática, el flujo completo permite cambiar cantidad
- **Borrar datos viejos**: el usuario borró datos de Expo Go para empezar de 0 — el APK será limpio
- **Posibles mejoras futuras**:
  - Historial semanal/mensual de macros
  - Gráficas de progreso de peso/grasa corporal
  - Editar/eliminar comidas registradas
  - Notificaciones/recordatorios
  - Modo offline para estimaciones (cache de productos)

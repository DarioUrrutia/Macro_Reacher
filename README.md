# Macro Reacher

App movil personal para controlar macronutrientes y alcanzar objetivos de composicion corporal. Construida con React Native + Expo, usa GPT-4o para escanear etiquetas nutricionales y estimar alimentos, Whisper para entrada por voz, y SQLite para almacenamiento local.

## Funcionalidades

- **Dashboard** con anillo calorico, barras de macros (proteina, carbos, grasa) y objetivos diarios
- **Escaneo de etiquetas** nutricionales con la camara usando GPT-4o Vision
- **Subida de fotos** desde galeria para analizar etiquetas existentes
- **Entrada por voz** con grabacion de audio + transcripcion via Whisper API
- **Busqueda de alimentos** con estimacion nutricional por IA cuando el producto no existe en la base de datos
- **Base de datos local** (SQLite) para productos, comidas y perfil del usuario
- **Calculo de TDEE** basado en peso, altura, edad, sexo y nivel de actividad
- **Objetivos de composicion corporal** con timeline estimado segun deficit/superavit elegido
- **Modos de objetivo**: deficit agresivo, moderado, mantenimiento, volumen lean, volumen agresivo

## Stack

- **Expo SDK 54** con expo-router
- **React Native 0.81** + React 19
- **expo-sqlite** para base de datos local
- **expo-camera** + **expo-image-picker** para escaneo y galeria
- **expo-audio** + **OpenAI Whisper** para entrada por voz
- **OpenAI GPT-4o** para vision y estimacion nutricional
- **TypeScript**

## Instalacion

```bash
# Clonar el repositorio
git clone https://github.com/DarioUrrutia/Macro_Reacher.git
cd Macro_Reacher

# Instalar dependencias
npm install

# Configurar API key de OpenAI
cp .env.example .env
# Editar .env y poner tu clave de OpenAI

# Iniciar en modo desarrollo
npx expo start
```

## Configuracion

Crear un archivo `.env` en la raiz del proyecto con:

```
EXPO_PUBLIC_OPENAI_API_KEY=tu_clave_de_openai_aqui
```

Puedes obtener una API key en [platform.openai.com](https://platform.openai.com/api-keys).

## Build APK

```bash
# Generar APK para Android
eas build --profile preview --platform android
```

## Estructura del proyecto

```
src/
  components/    # Componentes de UI (CalorieRing, MacroBar, MealCard, etc.)
  constants/     # Tema visual y prompts de IA
  db/            # Inicializacion de SQLite y queries
  hooks/         # Hooks personalizados (useDailyLog, useProducts, etc.)
  services/      # Logica de negocio (OpenAI, Whisper, TDEE, composicion corporal)
  types/         # Definiciones de TypeScript
  utils/         # Utilidades de fecha y formato

app/
  (tabs)/        # Pantallas principales (dashboard, escanear, perfil, productos)
  ...            # Pantallas de detalle y registro
```

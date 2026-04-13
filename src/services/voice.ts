import { Platform } from 'react-native';

let ExpoSpeechRecognitionModule: any = null;
let useSpeechRecognitionEvent: any = () => {};

try {
  const mod = require('expo-speech-recognition');
  ExpoSpeechRecognitionModule = mod.ExpoSpeechRecognitionModule;
  useSpeechRecognitionEvent = mod.useSpeechRecognitionEvent;
} catch {
  // Module not available (e.g. Expo Go)
}

export const isVoiceAvailable = ExpoSpeechRecognitionModule != null;

export async function requestVoicePermissions(): Promise<boolean> {
  if (!ExpoSpeechRecognitionModule) return false;
  const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
  return result.granted;
}

export function startListening() {
  if (!ExpoSpeechRecognitionModule) return;
  ExpoSpeechRecognitionModule.start({
    lang: 'es-419',
    interimResults: true,
    maxAlternatives: 1,
  });
}

export function stopListening() {
  if (!ExpoSpeechRecognitionModule) return;
  ExpoSpeechRecognitionModule.stop();
}

export { useSpeechRecognitionEvent };

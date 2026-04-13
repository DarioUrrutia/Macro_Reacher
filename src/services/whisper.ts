import {
  useAudioRecorder,
  RecordingPresets,
  requestRecordingPermissionsAsync,
} from 'expo-audio';
import { getApiKey } from './openai';

let recorderRef: ReturnType<typeof useAudioRecorder> | null = null;

export function setRecorderRef(recorder: ReturnType<typeof useAudioRecorder>) {
  recorderRef = recorder;
}

export async function startRecording(): Promise<boolean> {
  const permission = await requestRecordingPermissionsAsync();
  if (!permission.granted) return false;

  if (!recorderRef) throw new Error('Recorder no inicializado');

  recorderRef.record();
  return true;
}

export async function stopAndTranscribe(): Promise<string> {
  if (!recorderRef) throw new Error('Recorder no inicializado');

  recorderRef.stop();

  // Small delay to ensure file is written
  await new Promise((r) => setTimeout(r, 300));

  const uri = recorderRef.uri;
  if (!uri) throw new Error('No se pudo obtener el audio');

  const key = getApiKey();
  if (!key) throw new Error('API key de OpenAI no configurada');

  const formData = new FormData();
  formData.append('file', {
    uri,
    type: 'audio/m4a',
    name: 'audio.m4a',
  } as any);
  formData.append('model', 'whisper-1');
  formData.append('language', 'es');

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Error de Whisper (${response.status}): ${error}`);
  }

  const data = await response.json();
  return data.text || '';
}

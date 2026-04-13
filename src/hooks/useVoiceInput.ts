import { useState, useCallback } from 'react';
import { useSpeechRecognitionEvent, startListening, stopListening, requestVoicePermissions, isVoiceAvailable } from '../services/voice';

export function useVoiceInput() {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSpeechRecognitionEvent('result', (event: any) => {
    const text = event.results[0]?.transcript ?? '';
    setTranscript(text);
    if (event.isFinal) {
      setIsListening(false);
    }
  });

  useSpeechRecognitionEvent('error', (event: any) => {
    setError(event.error);
    setIsListening(false);
  });

  useSpeechRecognitionEvent('end', () => {
    setIsListening(false);
  });

  const start = useCallback(async () => {
    if (!isVoiceAvailable) {
      setError('Reconocimiento de voz no disponible en Expo Go');
      return;
    }
    setError(null);
    setTranscript('');
    const granted = await requestVoicePermissions();
    if (!granted) {
      setError('Permisos de micrófono denegados');
      return;
    }
    setIsListening(true);
    startListening();
  }, []);

  const stop = useCallback(() => {
    stopListening();
    setIsListening(false);
  }, []);

  return { transcript, isListening, error, start, stop, isVoiceAvailable };
}

import Constants from 'expo-constants';
import { LABEL_SCAN_SYSTEM_PROMPT, LABEL_SCAN_USER_PROMPT, ESTIMATION_SYSTEM_PROMPT } from '../constants/prompts';
import type { LabelScanResult, EstimationResult } from '../types';

let apiKey: string | null = null;

export function setApiKey(key: string) {
  apiKey = key;
}

export function getApiKey(): string | null {
  if (apiKey) return apiKey;
  // Fallback: leer del .env via expo-constants
  const envKey = Constants.expoConfig?.extra?.openaiApiKey
    ?? process.env.EXPO_PUBLIC_OPENAI_API_KEY
    ?? null;
  return envKey;
}

async function callGPT4o(messages: { role: string; content: any }[]): Promise<string> {
  const key = getApiKey();
  if (!key) throw new Error('API key de OpenAI no configurada');

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages,
      max_tokens: 1000,
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Error de OpenAI (${response.status}): ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export async function scanLabel(base64Image: string): Promise<LabelScanResult> {
  const messages = [
    { role: 'system', content: LABEL_SCAN_SYSTEM_PROMPT },
    {
      role: 'user',
      content: [
        { type: 'text', text: LABEL_SCAN_USER_PROMPT },
        {
          type: 'image_url',
          image_url: { url: `data:image/jpeg;base64,${base64Image}`, detail: 'high' },
        },
      ],
    },
  ];

  const responseText = await callGPT4o(messages);
  const cleaned = responseText.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned) as LabelScanResult;
}

export async function estimateFood(description: string): Promise<EstimationResult> {
  const messages = [
    { role: 'system', content: ESTIMATION_SYSTEM_PROMPT },
    { role: 'user', content: description },
  ];

  const responseText = await callGPT4o(messages);
  const cleaned = responseText.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned) as EstimationResult;
}

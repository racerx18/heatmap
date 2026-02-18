import type { ArrivalGrid } from '../types';
import { buildEmptyGrid } from '../utils/constants';

const SYSTEM_PROMPT = `You extract emergency department arrivals into a 7x24 numeric array. Return JSON only with key arrivals.`;

export async function parseVolumeWithGemini(file: File, apiKey: string): Promise<ArrivalGrid> {
  const base64 = await file.arrayBuffer().then((buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: 'user',
            parts: [
              { text: 'Parse this volume file into 7x24 arrivals matrix.' },
              { inlineData: { mimeType: file.type || 'application/octet-stream', data: base64 } },
            ],
          },
        ],
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini parse failed: ${response.status}`);
  }

  const data = await response.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  const parsed = JSON.parse(raw.match(/\{[\s\S]*\}/)?.[0] ?? '{}');

  if (!Array.isArray(parsed.arrivals) || parsed.arrivals.length !== 7) {
    return buildEmptyGrid();
  }

  return parsed.arrivals.map((day: unknown) =>
    Array.isArray(day) ? day.slice(0, 24).map((n) => Number(n) || 0) : Array.from({ length: 24 }, () => 0),
  );
}

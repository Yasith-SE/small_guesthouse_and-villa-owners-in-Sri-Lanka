import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '2mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403/i.test(raw)) {
    return {
      status: 401,
      message: 'Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message: 'Rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: raw || 'Could not reach the Google helper service right now.',
  };
}

interface VillaContext {
  villaName?: string;
  hostName?: string;
  hostPhone?: string;
  location?: string;
  address?: string;
  checkIn?: string;
  checkOut?: string;
  earlyCheckInNote?: string;
  wifiName?: string;
  wifiPassword?: string;
  gateCode?: string;
  keyboxLocation?: string;
  breakfastHours?: string;
  breakfastDetails?: string;
  quietHours?: string;
  tukTukTip?: string;
  emergencyNote?: string;
}

interface ReplyContext {
  title?: string;
  category?: string;
  body?: string;
}

app.post('/api/assistant/reply', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Smart reply drafting needs a Gemini API key configured in Settings > Secrets.',
    });
    return;
  }

  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const guestName = typeof req.body?.guestName === 'string' ? req.body.guestName.trim() : '';
  const villa = (req.body?.villa ?? {}) as VillaContext;
  const savedReplies = Array.isArray(req.body?.savedReplies)
    ? (req.body.savedReplies as ReplyContext[]).slice(0, 20)
    : [];

  if (!message) {
    res.status(400).json({ error: 'Please enter a guest message.' });
    return;
  }

  const factsBlock = [
    `Villa name: ${villa.villaName || 'Our Villa'}`,
    `Host name: ${villa.hostName || 'Host'}`,
    `Location: ${villa.location || 'Sri Lanka'}`,
    `Address: ${villa.address || ''}`,
    `Check-in: ${villa.checkIn || '2:00 PM'}`,
    `Check-out: ${villa.checkOut || '11:00 AM'}`,
    `Early check-in / luggage: ${villa.earlyCheckInNote || ''}`,
    `Wi-Fi network: ${villa.wifiName || ''}`,
    `Wi-Fi password: ${villa.wifiPassword || ''}`,
    `Gate code: ${villa.gateCode || ''}`,
    `Keybox location: ${villa.keyboxLocation || ''}`,
    `Breakfast hours: ${villa.breakfastHours || ''}`,
    `Breakfast details: ${villa.breakfastDetails || ''}`,
    `Quiet hours: ${villa.quietHours || ''}`,
    `Tuk-tuk / transfer tip: ${villa.tukTukTip || ''}`,
    `Local help / emergency: ${villa.emergencyNote || ''}`,
    `Host phone: ${villa.hostPhone || ''}`,
  ].join('\n');

  const templatesBlock = savedReplies
    .map((r) => `- [${r.category || 'general'}] ${r.title || 'Reply'}: ${r.body || ''}`)
    .join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a warm, genuine Sri Lankan guesthouse host writing a short WhatsApp reply to a guest. ' +
        'Keep the tone friendly, concise, and clear (2-5 short sentences max, easy to read on a phone). ' +
        'Use ONLY the property facts and saved replies provided below. Never invent codes, passwords, prices, or policies. ' +
        'If a question asks for something not listed in the facts, warmly say you will check and confirm shortly. ' +
        'Format lightly for WhatsApp (short lines, bold *only* for codes or Wi-Fi password when relevant). Do not add meta commentary.',
      input:
        `Property facts:\n${factsBlock}\n\n` +
        `Host saved templates:\n${templatesBlock}\n\n` +
        `Guest name: ${guestName || 'Guest'}\n` +
        `Guest WhatsApp message: "${message}"\n\n` +
        `Write the exact WhatsApp message to send back:`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = (interaction.output_text ?? '').trim();
    if (!reply) {
      res.status(502).json({ error: 'Received an empty reply draft. Please try again.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/assistant/maps', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Google Maps place discovery needs a Gemini API key in Settings > Secrets.',
    });
    return;
  }

  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  const location = typeof req.body?.location === 'string' ? req.body.location.trim() : 'Galle Fort, Sri Lanka';
  const rawLat = Number(req.body?.latitude);
  const rawLng = Number(req.body?.longitude);
  const hasCoords = Number.isFinite(rawLat) && Number.isFinite(rawLng);

  if (!query) {
    res.status(400).json({ error: 'Please enter what kind of place you are looking for.' });
    return;
  }

  try {
    const mapsTool: { type: 'google_maps'; latitude?: number; longitude?: number } = hasCoords
      ? { type: 'google_maps', latitude: rawLat, longitude: rawLng }
      : { type: 'google_maps' };

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You help small Sri Lankan guesthouse hosts recommend trustworthy nearby spots to guests over WhatsApp. ' +
        'Return a brief, warm recommendation summary (3 to 5 specific places) with practical details like what to order, walking/tuk-tuk distance if known, and best time to visit. Keep it concise.',
      input: `Find great options for "${query}" near ${location}.`,
      tools: [mapsTool],
      store: false,
    });

    const placesByUrl = new Map<
      string,
      { name: string; url: string; snippets: string[] }
    >();

    for (const step of interaction.steps ?? []) {
      if (step.type === 'google_maps_result') {
        const results = (step as { result?: Array<{ places?: Array<{ name?: string; url?: string; review_snippets?: unknown[] }> }> }).result ?? [];
        for (const group of results) {
          for (const place of group.places ?? []) {
            if (place.url) {
              const snippets = Array.isArray(place.review_snippets)
                ? place.review_snippets
                    .map((s) => (typeof s === 'string' ? s : (s as { text?: string })?.text || ''))
                    .filter((s) => s.length > 0)
                    .slice(0, 2)
                : [];
              placesByUrl.set(place.url, {
                name: place.name || 'Google Maps Place',
                url: place.url,
                snippets,
              });
            }
          }
        }
      } else if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              const a = ann as {
                type?: string;
                url?: string;
                name?: string;
                title?: string;
                review_snippets?: unknown[];
              };
              if (a.type === 'place_citation' && a.url && !placesByUrl.has(a.url)) {
                const snippets = Array.isArray(a.review_snippets)
                  ? a.review_snippets
                      .map((s) => (typeof s === 'string' ? s : (s as { text?: string })?.text || ''))
                      .filter((s) => s.length > 0)
                      .slice(0, 2)
                  : [];
                placesByUrl.set(a.url, {
                  name: a.name || a.title || 'Google Maps Place',
                  url: a.url,
                  snippets,
                });
              } else if (a.type === 'url_citation' && a.url && !placesByUrl.has(a.url)) {
                placesByUrl.set(a.url, {
                  name: a.title || 'Map Link',
                  url: a.url,
                  snippets: [],
                });
              }
            }
          }
        }
      }
    }

    res.json({
      summary: (interaction.output_text ?? '').trim(),
      places: Array.from(placesByUrl.values()),
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/assistant/search', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Fresh local search needs a Gemini API key in Settings > Secrets.',
    });
    return;
  }

  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  const location = typeof req.body?.location === 'string' ? req.body.location.trim() : 'Galle Fort, Sri Lanka';

  if (!query) {
    res.status(400).json({ error: 'Please enter a local question to check.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You help Sri Lankan guesthouse hosts check fresh, practical facts to share with travelers on WhatsApp (weather, Poya day dates, train timings, sunset times, festivals, airport transfer tips, local rules). ' +
        'Give a short, clear, up-to-date answer (3-6 sentences max) formatted so a host can paste it straight into WhatsApp.',
      input: `Location context: ${location}\nQuestion: ${query}`,
      tools: [{ type: 'google_search' }],
      store: false,
    });

    const sourcesByUrl = new Map<string, { title: string; url: string }>();
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              const a = ann as { type?: string; url?: string; title?: string };
              if (a.type === 'url_citation' && a.url && !sourcesByUrl.has(a.url)) {
                sourcesByUrl.set(a.url, {
                  title: a.title || a.url,
                  url: a.url,
                });
              }
            }
          }
        }
      }
    }

    res.json({
      answer: (interaction.output_text ?? '').trim(),
      sources: Array.from(sourcesByUrl.values()).slice(0, 6),
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist'));

  if (isProd) {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CeylonReply server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

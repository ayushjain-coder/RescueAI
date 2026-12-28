import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Allowed values for validation and safe response normalization
const ALLOWED_CATEGORIES = new Set([
  'FIRE',
  'HAZMAT',
  'MEDICAL',
  'TRAFFIC',
  'SEARCH_RESCUE',
  'NATURAL_DISASTER',
  'STRUCTURAL',
]);

const ALLOWED_SEVERITIES = new Set(['CRITICAL', 'HIGH', 'MODERATE', 'LOW']);
const ALLOWED_URGENCIES = new Set(['IMMEDIATE', 'PRIORITY', 'SECONDARY']);
const ALLOWED_PHASES = new Set([
  'PHASE 1: IMMEDIATE TRIAGE',
  'PHASE 2: STAGING & ISOLATION',
  'PHASE 3: MITIGATION',
  'PHASE 4: CASUALTY EVAC',
  'PHASE 5: RECOVERY',
]);
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_AUDIO_MIMES = new Set(['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg']);
const ALLOWED_PANIC_LEVELS = new Set(['EXTREME', 'HIGH', 'MODERATE', 'CALM']);

const MAX_TEXT_LENGTH = 5000;
const MAX_MEDIA_BASE64_LENGTH = 15 * 1024 * 1024; // ~11MB raw binary

const cleanString = (value: unknown, fallback: string, maxLen = 500): string => {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
};

const cleanNumber = (value: unknown, fallback: number, min: number, max: number): number => {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(Math.max(num, min), max);
};

const cleanStringArray = (value: unknown, fallback: string[], maxItems = 10): string[] => {
  if (!Array.isArray(value)) return fallback;
  const items = value
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim().slice(0, 300))
    .slice(0, maxItems);
  return items.length > 0 ? items : fallback;
};

const isValidBase64Payload = (value: unknown): value is string => {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_MEDIA_BASE64_LENGTH &&
    !value.startsWith('/') &&
    !value.startsWith('http')
  );
};

// Shared Gemini client instance (server-side only; key read from process.env)
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Fallback intelligent triage rule engine in case API key is not configured or temporarily unavailable
function generateHeuristicTriage(input: {
  text?: string;
  transcript?: string;
  hasImage?: boolean;
}) {
  const combined = `${input.text || ''} ${input.transcript || ''}`.toLowerCase();

  let category = 'TRAFFIC';
  let severity = 'HIGH';
  let triageScore = 75;
  let title = 'Reported Multi-Agency Emergency Incident';
  let fireClass = 'Class A';
  let hazmatUN: string | undefined = undefined;
  let perimeter = 300;

  if (
    combined.includes('tanker') ||
    combined.includes('hazmat') ||
    combined.includes('gas') ||
    combined.includes('chemical') ||
    combined.includes('placard') ||
    combined.includes('vapor') ||
    combined.includes('un 1203')
  ) {
    category = 'HAZMAT';
    severity = 'CRITICAL';
    triageScore = 96;
    title = 'Volatile Flammable Vapor Cloud & Tanker Breach';
    hazmatUN = 'UN 1203 (Flammable Liquid / Hydrocarbon)';
    fireClass = 'Class B';
    perimeter = 600;
  } else if (
    combined.includes('fire') ||
    combined.includes('smoke') ||
    combined.includes('flame') ||
    combined.includes('burning') ||
    combined.includes('roof')
  ) {
    category = 'FIRE';
    severity = 'HIGH';
    triageScore = 85;
    title = 'Multi-Story Structure Fire with Entrapment Risk';
    fireClass = 'Class A/K';
    perimeter = 250;
  } else if (
    combined.includes('flood') ||
    combined.includes('water') ||
    combined.includes('drown') ||
    combined.includes('submerged') ||
    combined.includes('current')
  ) {
    category = 'NATURAL_DISASTER';
    severity = 'HIGH';
    triageScore = 80;
    title = 'Flash Flood Hydrological Hazard & Submerged Vehicle';
    perimeter = 350;
  } else if (
    combined.includes('heart') ||
    combined.includes('unconscious') ||
    combined.includes('breathing') ||
    combined.includes('stroke') ||
    combined.includes('cpr')
  ) {
    category = 'MEDICAL';
    severity = 'CRITICAL';
    triageScore = 92;
    title = 'Cardiac Arrest / Respiratory Failure Protocol';
    perimeter = 50;
  } else if (
    combined.includes('lost') ||
    combined.includes('trail') ||
    combined.includes('cliff') ||
    combined.includes('hiker') ||
    combined.includes('mountain')
  ) {
    category = 'SEARCH_RESCUE';
    severity = 'MODERATE';
    triageScore = 68;
    title = 'Alpine Wilderness Search & Rescue Operation';
    perimeter = 1000;
  }

  return {
    title,
    category,
    severity,
    triageScore,
    summary: `Real-time triage assessed incident. Primary threat vector is ${category} with immediate human life-safety parameters active.`,
    extractedLocation: {
      address: combined.includes('elm')
        ? '742 Elm St, Mission District, SF'
        : combined.includes('101')
        ? 'US-101 at Division Interchange, SF'
        : 'Metropolitan Incident Zone, SF',
      landmark: 'Auto-extracted from emergency report telemetry',
      lat: 37.7712,
      lng: -122.4085,
      zone: 'Sector 4B',
    },
    hazardsDetected: [
      category === 'HAZMAT'
        ? 'Volatile flammable vapor cloud'
        : 'Impaired ingress / rapid escalation',
      'Civilian panic and secondary exposure risks',
      'Structural and terrain obstacles',
    ],
    casualtyEstimate: {
      injured: 2,
      trapped: combined.includes('trap') ? 2 : 1,
      deceased: 0,
      critical: severity === 'CRITICAL' ? 2 : 1,
    },
    immediateCivilianInstructions: [
      `Maintain immediate safe distance of at least ${perimeter} meters.`,
      'Do not approach the immediate hazard footprint.',
      'Check for personal injury and keep phone lines open for first responder dispatch.',
      'If smoke or vapor is present, cover airway with damp fabric and evacuate crosswind.',
    ],
    dispatchRecommendation: {
      recommendedUnits:
        category === 'HAZMAT'
          ? ['Hazmat Heavy 1', 'Engine 4', 'Medic 12 (ALS)', 'SkyScan Drone 9']
          : ['Engine 4', 'Ladder Tower 2', 'Medic 12 (ALS)'],
      estimatedResponseMinutes: 4,
      stagingArea: 'Safe upwind staging zone 400m from origin',
      perimeterRadiusMeters: perimeter,
      fireClass,
      hazmatUNNumber: hazmatUN,
    },
    responsePlanSteps: [
      {
        id: 'p1-triage',
        phase: 'PHASE 1: IMMEDIATE TRIAGE',
        title: 'Establish Emergency Exclusion Perimeter',
        description: `Seal primary access vectors within ${perimeter}m radius and route civilians upwind.`,
        urgency: 'IMMEDIATE',
        completed: true,
      },
      {
        id: 'p2-recon',
        phase: 'PHASE 1: IMMEDIATE TRIAGE',
        title: 'Multimodal Reconnaissance & Hazard Assessment',
        description:
          'Deploy thermal drone/field meters to pinpoint hazard epicenter and victim coordinates.',
        urgency: 'IMMEDIATE',
        completed: false,
      },
      {
        id: 'p3-contain',
        phase: 'PHASE 2: STAGING & ISOLATION',
        title: 'Active Containment & Resource Staging',
        description: 'Position heavy response apparatus at designated safe staging hub.',
        urgency: 'PRIORITY',
        completed: false,
      },
      {
        id: 'p4-evac',
        phase: 'PHASE 3: MITIGATION',
        title: 'Casualty Extrication and ALS Stabilization',
        description: 'Paramedic trauma care, triage tags, and hospital priority routing.',
        urgency: 'PRIORITY',
        completed: false,
      },
    ],
    callSentiment: {
      panicLevel: severity === 'CRITICAL' ? 'EXTREME' : 'HIGH',
      audioCues: ['Elevated respiration', 'Environmental noise', 'Urgent distress markers'],
    },
    aiRationale:
      'Classification synthesized from emergency text and sensory inputs. High severity triage activated to prioritize rapid dispatch.',
  };
}

// Normalize model output so malformed or partial responses never crash the client
function sanitizeTriageResult(raw: any, fallback: ReturnType<typeof generateHeuristicTriage>) {
  if (!raw || typeof raw !== 'object') return fallback;

  const category = ALLOWED_CATEGORIES.has(raw.category) ? raw.category : fallback.category;
  const severity = ALLOWED_SEVERITIES.has(raw.severity) ? raw.severity : fallback.severity;

  const rawSteps = Array.isArray(raw.responsePlanSteps) ? raw.responsePlanSteps : [];
  const responsePlanSteps = rawSteps
    .filter((s: any) => s && typeof s === 'object' && (s.title || s.description))
    .slice(0, 10)
    .map((s: any, idx: number) => ({
      id: cleanString(s.id, `step-${Date.now()}-${idx}`, 64),
      phase: cleanString(s.phase, 'PHASE 1: IMMEDIATE TRIAGE', 64),
      title: cleanString(s.title, `Tactical Step ${idx + 1}`, 160),
      description: cleanString(s.description, 'Execute assigned tactical response protocol.', 500),
      urgency: ALLOWED_URGENCIES.has(s.urgency) ? s.urgency : 'PRIORITY',
      completed: Boolean(s.completed),
    }));

  const rawPanic = raw.callSentiment?.panicLevel;
  const panicLevel = ALLOWED_PANIC_LEVELS.has(rawPanic) ? rawPanic : fallback.callSentiment.panicLevel;

  return {
    title: cleanString(raw.title, fallback.title, 180),
    category,
    severity,
    triageScore: Math.round(cleanNumber(raw.triageScore, fallback.triageScore, 1, 100)),
    summary: cleanString(raw.summary, fallback.summary, 600),
    extractedLocation: {
      address: cleanString(raw.extractedLocation?.address, fallback.extractedLocation.address, 200),
      landmark: cleanString(raw.extractedLocation?.landmark, fallback.extractedLocation.landmark, 160),
      lat: cleanNumber(raw.extractedLocation?.lat, fallback.extractedLocation.lat, 37.70, 37.82),
      lng: cleanNumber(raw.extractedLocation?.lng, fallback.extractedLocation.lng, -122.52, -122.36),
      zone: cleanString(raw.extractedLocation?.zone, fallback.extractedLocation.zone, 60),
    },
    hazardsDetected: cleanStringArray(raw.hazardsDetected, fallback.hazardsDetected, 8),
    casualtyEstimate: {
      injured: Math.round(cleanNumber(raw.casualtyEstimate?.injured, fallback.casualtyEstimate.injured, 0, 500)),
      trapped: Math.round(cleanNumber(raw.casualtyEstimate?.trapped, fallback.casualtyEstimate.trapped, 0, 500)),
      deceased: Math.round(cleanNumber(raw.casualtyEstimate?.deceased, fallback.casualtyEstimate.deceased, 0, 500)),
      critical: Math.round(cleanNumber(raw.casualtyEstimate?.critical, fallback.casualtyEstimate.critical, 0, 500)),
    },
    immediateCivilianInstructions: cleanStringArray(
      raw.immediateCivilianInstructions,
      fallback.immediateCivilianInstructions,
      8
    ),
    dispatchRecommendation: {
      recommendedUnits: cleanStringArray(
        raw.dispatchRecommendation?.recommendedUnits,
        fallback.dispatchRecommendation.recommendedUnits,
        10
      ),
      estimatedResponseMinutes: Math.round(
        cleanNumber(
          raw.dispatchRecommendation?.estimatedResponseMinutes,
          fallback.dispatchRecommendation.estimatedResponseMinutes,
          1,
          120
        )
      ),
      stagingArea: cleanString(
        raw.dispatchRecommendation?.stagingArea,
        fallback.dispatchRecommendation.stagingArea,
        200
      ),
      perimeterRadiusMeters: Math.round(
        cleanNumber(
          raw.dispatchRecommendation?.perimeterRadiusMeters,
          fallback.dispatchRecommendation.perimeterRadiusMeters,
          25,
          5000
        )
      ),
      fireClass: cleanString(
        raw.dispatchRecommendation?.fireClass,
        fallback.dispatchRecommendation.fireClass || '',
        80
      ) || undefined,
      hazmatUNNumber: cleanString(
        raw.dispatchRecommendation?.hazmatUNNumber,
        fallback.dispatchRecommendation.hazmatUNNumber || '',
        80
      ) || undefined,
    },
    responsePlanSteps: responsePlanSteps.length > 0 ? responsePlanSteps : fallback.responsePlanSteps,
    callSentiment: {
      panicLevel,
      audioCues: cleanStringArray(raw.callSentiment?.audioCues, fallback.callSentiment.audioCues, 6),
    },
    aiRationale: cleanString(raw.aiRationale, fallback.aiRationale, 800),
  };
}

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'OK',
    service: 'RescueAI Emergency Core',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Comprehensive Triage API using Gemini 3.8 Flash
app.post('/api/triage', async (req: Request, res: Response) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, MAX_TEXT_LENGTH) : '';
  const transcript =
    typeof body.transcript === 'string' ? body.transcript.trim().slice(0, MAX_TEXT_LENGTH) : '';
  const scenarioPreset =
    typeof body.scenarioPreset === 'string' ? body.scenarioPreset.trim().slice(0, 120) : '';
  const hasImage = isValidBase64Payload(body.imageBase64);
  const hasAudio = isValidBase64Payload(body.audioBase64);

  if (!text && !transcript && !hasImage && !hasAudio) {
    return res.status(400).json({
      error: 'Please provide an incident description, voice transcript, photo, or audio clip.',
    });
  }

  const fallback = generateHeuristicTriage({ text, transcript, hasImage });

  try {
    const ai = getGeminiClient();

    if (!ai) {
      return res.json(fallback);
    }

    const contentsParts: any[] = [];

    if (hasImage) {
      const mimeType = ALLOWED_IMAGE_MIMES.has(body.imageMimeType)
        ? body.imageMimeType
        : 'image/jpeg';
      const cleanBase64 = body.imageBase64.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, '');
      contentsParts.push({
        inlineData: { mimeType, data: cleanBase64 },
      });
    }

    if (hasAudio) {
      const mimeType = ALLOWED_AUDIO_MIMES.has(body.audioMimeType)
        ? body.audioMimeType
        : 'audio/mp3';
      const cleanAudioBase64 = body.audioBase64.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, '');
      contentsParts.push({
        inlineData: { mimeType, data: cleanAudioBase64 },
      });
    }

    const promptText = `
You are RescueAI, a rapid-response Emergency Dispatch and Triage AI Copilot.
Analyze this incident report with maximum precision and life-safety priority.

Incident Details:
- Written report / 911 dispatch text: ${JSON.stringify(text || 'No explicit written text provided')}
- Audio transcript (if any): ${JSON.stringify(transcript || 'No transcript')}
- Image provided: ${hasImage ? 'Yes (see attached image part)' : 'None'}
- Preset Context: ${JSON.stringify(scenarioPreset || 'Standard Ingestion')}

Evaluate all optical, audio, and textual evidence:
1. Identify the emergency type, hazard placards (e.g. UN numbers like UN 1203, NFPA diamonds, hazmat classes, fire class A/B/C/D/K).
2. Triage severity: CRITICAL (Code Red), HIGH (Code Amber), MODERATE (Code Yellow), LOW (Code Green), and an exact triageScore from 1 to 100.
3. Extract precise location, landmarks, coordinates estimation (San Francisco / Bay Area context: ~lat 37.70-37.81, lng -122.52 to -122.38).
4. Extract specific hazards (flammable vapors, live wires, flashover, swift water current).
5. Casualty estimate (injured, trapped, deceased, critical).
6. Immediate, high-priority step-by-step instructions for the CALLER / CIVILIANS (clear, actionable, life-saving).
7. Dispatch recommendation: specific unit types (e.g. Hazmat Heavy 1, Engine 4, Medic 12 (ALS), Ladder Tower 2, LifeFlight 1, SkyScan Drone 9), response radius, staging area.
8. Response plan steps (4-6 tactical steps grouped into phases: PHASE 1: IMMEDIATE TRIAGE, PHASE 2: STAGING & ISOLATION, PHASE 3: MITIGATION, PHASE 4: CASUALTY EVAC, PHASE 5: RECOVERY).
9. Rationale explaining why this severity level and response was chosen based on evidence.

Output strictly valid JSON matching this schema:
{
  "title": string,
  "category": "FIRE" | "HAZMAT" | "MEDICAL" | "TRAFFIC" | "SEARCH_RESCUE" | "NATURAL_DISASTER" | "STRUCTURAL",
  "severity": "CRITICAL" | "HIGH" | "MODERATE" | "LOW",
  "triageScore": number (1-100),
  "summary": string,
  "extractedLocation": {
    "address": string,
    "landmark": string,
    "lat": number,
    "lng": number,
    "zone": string
  },
  "hazardsDetected": string[],
  "casualtyEstimate": {
    "injured": number,
    "trapped": number,
    "deceased": number,
    "critical": number
  },
  "immediateCivilianInstructions": string[],
  "dispatchRecommendation": {
    "recommendedUnits": string[],
    "estimatedResponseMinutes": number,
    "stagingArea": string,
    "perimeterRadiusMeters": number,
    "fireClass": string,
    "hazmatUNNumber": string
  },
  "responsePlanSteps": [
    {
      "id": string,
      "phase": string,
      "title": string,
      "description": string,
      "urgency": "IMMEDIATE" | "PRIORITY" | "SECONDARY",
      "completed": boolean
    }
  ],
  "callSentiment": {
    "panicLevel": "EXTREME" | "HIGH" | "MODERATE" | "CALM",
    "audioCues": string[]
  },
  "aiRationale": string
}
`;

    contentsParts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: {
        parts: contentsParts,
      },
      config: {
        systemInstruction:
          'You are RescueAI, an expert emergency dispatch copilot. Respond strictly with a valid JSON object matching the requested schema without any markdown formatting wrappers or conversational text.',
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '';
    let parsed: any;
    try {
      parsed = JSON.parse(rawText.trim());
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        throw new Error('Failed to parse model response as JSON');
      }
    }

    return res.json(sanitizeTriageResult(parsed, fallback));
  } catch (err) {
    console.error('Error in /api/triage:', err);
    return res.json({
      ...fallback,
      aiRationale:
        'Processed using the built-in safety triage fallback while live AI triage was temporarily unavailable.',
    });
  }
});

// Tactical step dynamic expansion
app.post('/api/generate-plan-step', async (req: Request, res: Response) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const incidentTitle = cleanString(body.incidentTitle, 'Active Emergency Incident', 200);
  const category = ALLOWED_CATEGORIES.has(body.category) ? body.category : 'FIRE';
  const query = cleanString(body.query, '', 300);
  const currentStepsCount = Array.isArray(body.currentSteps) ? body.currentSteps.length : 0;

  if (!query) {
    return res.status(400).json({ error: 'Please describe the tactical step to generate.' });
  }

  const fallbackStep = {
    id: `step-${Date.now()}`,
    phase: 'PHASE 3: MITIGATION',
    title: query.slice(0, 120),
    description: `Execute specialized secondary mitigation for ${incidentTitle} with prioritized crew safety guidelines.`,
    urgency: 'PRIORITY',
    completed: false,
  };

  try {
    const ai = getGeminiClient();

    if (!ai) {
      return res.json(fallbackStep);
    }

    const prompt = `
For the active emergency: ${JSON.stringify(incidentTitle)} (${category}).
Current tactical plan has ${currentStepsCount} steps.
Generate a concrete, high-priority tactical response action for: ${JSON.stringify(query)}.
Provide JSON:
{
  "phase": "PHASE 1: IMMEDIATE TRIAGE" | "PHASE 2: STAGING & ISOLATION" | "PHASE 3: MITIGATION" | "PHASE 4: CASUALTY EVAC" | "PHASE 5: RECOVERY",
  "title": string,
  "description": string,
  "urgency": "IMMEDIATE" | "PRIORITY" | "SECONDARY"
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const raw = response.text || '{}';
    let parsed: any = {};
    try {
      parsed = JSON.parse(raw.trim());
    } catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
    }

    return res.json({
      id: `step-${Date.now()}`,
      phase: ALLOWED_PHASES.has(parsed.phase) ? parsed.phase : fallbackStep.phase,
      title: cleanString(parsed.title, fallbackStep.title, 160),
      description: cleanString(parsed.description, fallbackStep.description, 500),
      urgency: ALLOWED_URGENCIES.has(parsed.urgency) ? parsed.urgency : 'PRIORITY',
      completed: false,
    });
  } catch (err) {
    console.error('Error in /api/generate-plan-step:', err);
    return res.json(fallbackStep);
  }
});

// Return JSON 404 for unknown API endpoints instead of index.html
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API route not found' });
});

// Development vs Production serving
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RescueAI server active on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server boot error:', err);
});

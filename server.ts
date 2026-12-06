import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  claimAdminPasscode,
  computePrivacySafeAnalytics,
  deleteExhibition,
  deleteOwnerReflection,
  getAdminAuthStatus,
  getAllExhibitionsAdmin,
  getOrCreateSession,
  getOwnerAlternativeLives,
  getOwnerReflections,
  getPublicExhibitions,
  loginVisitorUser,
  registerVisitorUser,
  saveDatabase,
  saveOwnerAlternativeLife,
  saveOwnerReflection,
  signToken,
  upsertArtifact,
  upsertExhibition,
  verifyAdminPasscode,
  verifyToken,
  type AuthTokenPayload,
} from './server/store';
import { generateAlternativeLife } from './server/narrativeEngine';

const PORT = 3000;

interface AuthenticatedRequest extends Request {
  auth?: AuthTokenPayload | null;
}

// Simple sliding-window rate limiter for AI generation
const aiRateLimitMap = new Map<string, number[]>();
const AI_RATE_WINDOW_MS = 60_000;
const AI_RATE_MAX_REQUESTS = 8;

function checkAiRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (aiRateLimitMap.get(key) || []).filter((t) => now - t < AI_RATE_WINDOW_MS);
  if (timestamps.length >= AI_RATE_MAX_REQUESTS) {
    aiRateLimitMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  aiRateLimitMap.set(key, timestamps);
  return true;
}

function parseBearer(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    req.auth = verifyToken(token);
  } else {
    req.auth = null;
  }
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.auth || req.auth.role !== 'admin') {
    res.status(403).json({ error: 'Curator authorization required.' });
    return;
  }
  next();
}

function resolveOwnerKey(req: AuthenticatedRequest): string | null {
  if (req.auth && req.auth.role === 'visitor') {
    return `user:${req.auth.sub}`;
  }
  const sessionToken = req.headers['x-session-token'];
  if (typeof sessionToken === 'string' && /^[a-zA-Z0-9_-]{8,128}$/.test(sessionToken)) {
    return `session:${sessionToken}`;
  }
  return null;
}

const sessionProgressSchema = z.object({
  sessionToken: z.string().min(8).max(128),
  visitorMode: z.enum(['spatial', 'directory']).optional(),
  audioUsed: z.boolean().optional(),
  visitedExhibitionId: z.string().max(64).optional(),
  completedExhibitionId: z.string().max(64).optional(),
  timeDelta: z.object({ exhibitionId: z.string().max(64), seconds: z.number().int().min(0).max(3600) }).optional(),
  choice: z.object({ exhibitionId: z.string().max(64), choiceId: z.string().max(64) }).optional(),
  artifactUpdate: z
    .object({
      artifactId: z.string().max(64),
      state: z.enum(['undiscovered', 'discovered', 'examined', 'completed']),
    })
    .optional(),
});

const reflectionSchema = z.object({
  id: z.string().max(128).optional(),
  entryType: z.enum(['reflection', 'unsent_letter', 'exhibition_note', 'memory_association', 'alternative_life', 'fragment']),
  exhibitionId: z.string().max(64).optional(),
  exhibitionTitle: z.string().max(160).optional(),
  title: z.string().min(1).max(160),
  content: z.string().min(1).max(6000),
});

const alternativeLifeSchema = z.object({
  decisionCrossesMind: z.string().max(500).optional(),
  childhoodDream: z.string().max(500).optional(),
  walkedAwayFrom: z.string().max(500).optional(),
  placeAlwaysWanted: z.string().max(500).optional(),
  pursueWithoutJudgment: z.string().max(500).optional(),
  connectionChangedDirection: z.string().max(500).optional(),
});

const exhibitionPayloadSchema = z.object({
  id: z.string().min(2).max(64),
  slug: z.string().min(2).max(64),
  roomNumber: z.string().min(1).max(32),
  title: z.string().min(2).max(160),
  subtitle: z.string().min(2).max(240),
  premise: z.string().min(5).max(1000),
  openingPassage: z.string().min(5).max(2000),
  narrative: z.array(z.string().min(1).max(3000)).min(1),
  closingLine: z.string().min(2).max(500),
  reflectionPrompt: z.string().min(2).max(400),
  choicePrompt: z.string().min(2).max(400),
  choices: z.array(
    z.object({
      id: z.string().min(1).max(64),
      label: z.string().min(1).max(240),
      outcomeTitle: z.string().min(1).max(120),
      outcomeText: z.string().min(1).max(600),
    })
  ),
  coverImage: z.string().max(300).optional(),
  environmentConfig: z.object({
    accentHex: z.string().max(16),
    lightTintHex: z.string().max(16).optional(),
    fogHex: z.string().max(16),
    ambientTone: z.enum(['rain', 'tungsten', 'cafe', 'spotlight', 'garden', 'workshop', 'hearth', 'wire', 'pine', 'mirror', 'hallway']),
    architecturalSymbol: z.enum(['arch', 'chairs', 'window', 'stage', 'doorway', 'compass', 'clock', 'receiver', 'horizon', 'mirror', 'key']),
    lightDirection: z.string().max(160),
    roomLabel: z.string().max(160),
  }),
  soundscape: z.enum([
    'lobby',
    'city',
    'unsaid',
    'almost-loved',
    'afraid-to-choose',
    'ordinary-life',
    'didnt-give-up',
    'childhood-house',
    'missed-call',
    'prove-nothing',
    'last-room',
    'secret-hallway',
    'exit',
  ]),
  themeTag: z.string().min(1).max(80),
  published: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
  allowUnsentMessage: z.boolean().optional(),
  allowMemoryAssociation: z.boolean().optional(),
  isLastRoom: z.boolean().optional(),
  artifacts: z.array(
    z.object({
      id: z.string().min(1).max(64),
      exhibitionId: z.string().min(1).max(64),
      accessionNumber: z.string().min(1).max(40),
      title: z.string().min(1).max(160),
      subtitle: z.string().min(1).max(160),
      artifactType: z.enum(['letter', 'photograph', 'audio_recording', 'object', 'transcript', 'timeline', 'clock', 'telephone']),
      description: z.string().min(1).max(800),
      narrativeContent: z.string().min(1).max(4000),
      hiddenNote: z.string().max(800).optional(),
      audioCueDescription: z.string().max(400).optional(),
      audioFrequency: z.number().optional(),
      interactivePrompt: z.string().max(300).optional(),
      rotatable: z.boolean().optional(),
      sortOrder: z.number().int().min(0).max(999),
      fragments: z
        .array(
          z.object({
            id: z.string(),
            label: z.string(),
            text: z.string(),
            footnote: z.string().optional(),
          })
        )
        .optional(),
    })
  ),
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(parseBearer);

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'museum-of-unlived-lives' });
  });

  // Public exhibitions
  app.get('/api/exhibitions', (_req, res) => {
    res.json({ exhibitions: getPublicExhibitions() });
  });

  // Session sync (anonymous or authenticated)
  app.post('/api/session/sync', (req: AuthenticatedRequest, res) => {
    const parsed = sessionProgressSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid session payload.' });
      return;
    }
    const data = parsed.data;
    const userId = req.auth?.role === 'visitor' ? req.auth.sub : null;
    const session = getOrCreateSession(data.sessionToken, userId);

    if (data.visitorMode) session.visitorMode = data.visitorMode;
    if (typeof data.audioUsed === 'boolean' && data.audioUsed) session.audioUsed = true;
    if (data.visitedExhibitionId && !session.visitedExhibitions.includes(data.visitedExhibitionId)) {
      session.visitedExhibitions.push(data.visitedExhibitionId);
    }
    if (data.completedExhibitionId && !session.completedExhibitions.includes(data.completedExhibitionId)) {
      session.completedExhibitions.push(data.completedExhibitionId);
    }
    if (data.timeDelta) {
      session.exhibitionTimeSpent[data.timeDelta.exhibitionId] =
        (session.exhibitionTimeSpent[data.timeDelta.exhibitionId] || 0) + data.timeDelta.seconds;
    }
    if (data.choice) {
      session.exhibitionChoices[data.choice.exhibitionId] = data.choice.choiceId;
    }
    if (data.artifactUpdate) {
      session.artifactStates[data.artifactUpdate.artifactId] = data.artifactUpdate.state;
    }

    session.lastActivityAt = new Date().toISOString();
    saveDatabase();
    res.json({ ok: true });
  });

  // Visitor Optional Auth
  app.post('/api/auth/register', (req, res) => {
    const schema = z.object({
      email: z.string().email().max(160),
      password: z.string().min(6).max(128),
      displayName: z.string().min(1).max(80).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide a valid email and password (at least 6 characters).' });
      return;
    }
    const result = registerVisitorUser(parsed.data.email, parsed.data.password, parsed.data.displayName || 'Visitor');
    if ('error' in result) {
      res.status(409).json({ error: result.error });
      return;
    }
    const token = signToken({ sub: result.id, role: result.role, email: result.email });
    res.status(201).json({ user: result, token });
  });

  app.post('/api/auth/login', (req, res) => {
    const schema = z.object({
      email: z.string().email().max(160),
      password: z.string().min(1).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid credentials format.' });
      return;
    }
    const user = loginVisitorUser(parsed.data.email, parsed.data.password);
    if (!user) {
      res.status(401).json({ error: 'Email or password was not recognized.' });
      return;
    }
    const token = signToken({ sub: user.id, role: user.role, email: user.email });
    res.json({ user, token });
  });

  app.get('/api/auth/me', (req: AuthenticatedRequest, res) => {
    if (!req.auth) {
      res.status(401).json({ error: 'Not signed in.' });
      return;
    }
    res.json({ user: { id: req.auth.sub, email: req.auth.email, role: req.auth.role } });
  });

  // Private Personal Reflections / Journal
  app.get('/api/journal', (req: AuthenticatedRequest, res) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.status(401).json({ error: 'Visitor session or account required.' });
      return;
    }
    res.json({ entries: getOwnerReflections(ownerKey) });
  });

  app.post('/api/journal', (req: AuthenticatedRequest, res) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.status(401).json({ error: 'Visitor session or account required.' });
      return;
    }
    const parsed = reflectionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Reflection entry could not be validated.' });
      return;
    }
    const now = new Date().toISOString();
    const saved = saveOwnerReflection(ownerKey, {
      id: parsed.data.id || crypto.randomUUID(),
      entryType: parsed.data.entryType,
      exhibitionId: parsed.data.exhibitionId,
      exhibitionTitle: parsed.data.exhibitionTitle,
      title: parsed.data.title,
      content: parsed.data.content,
      privacyMode: 'private',
      createdAt: now,
      updatedAt: now,
    });
    res.status(201).json({ entry: saved });
  });

  app.delete('/api/journal/:id', (req: AuthenticatedRequest, res) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.status(401).json({ error: 'Visitor session or account required.' });
      return;
    }
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const removed = deleteOwnerReflection(ownerKey, id);
    res.json({ deleted: removed });
  });

  // Personalized Alternative Life Generator (Server-side Gemini + Fallback)
  app.get('/api/alternative-life', (req: AuthenticatedRequest, res) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.json({ narratives: [] });
      return;
    }
    res.json({ narratives: getOwnerAlternativeLives(ownerKey) });
  });

  app.post('/api/alternative-life/generate', async (req: AuthenticatedRequest, res) => {
    const parsed = alternativeLifeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please keep each reflection under 500 characters.' });
      return;
    }

    const rateKey = resolveOwnerKey(req) || req.ip || 'anonymous';
    if (!checkAiRateLimit(rateKey)) {
      res.status(429).json({ error: 'Too many narrative requests. Please pause for a minute before generating another life.' });
      return;
    }

    const narrative = await generateAlternativeLife(parsed.data);
    const ownerKey = resolveOwnerKey(req);
    if (ownerKey) {
      saveOwnerAlternativeLife(ownerKey, narrative);
    }
    res.json({ narrative });
  });

  // Admin / Curator Authentication & CMS
  app.get('/api/admin/status', (_req, res) => {
    res.json(getAdminAuthStatus());
  });

  app.post('/api/admin/claim', (req, res) => {
    const schema = z.object({ passcode: z.string().min(6).max(128) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Passcode must be at least 6 characters.' });
      return;
    }
    const ok = claimAdminPasscode(parsed.data.passcode);
    if (!ok) {
      res.status(409).json({ error: 'Curator passcode is already configured.' });
      return;
    }
    const token = signToken({ sub: 'curator', role: 'admin', email: 'curator@museum.local' }, 24);
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const schema = z.object({ passcode: z.string().min(1).max(128) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    if (!verifyAdminPasscode(parsed.data.passcode)) {
      res.status(401).json({ error: 'Invalid curator passcode.' });
      return;
    }
    const token = signToken({ sub: 'curator', role: 'admin', email: 'curator@museum.local' }, 24);
    res.json({ token });
  });

  app.get('/api/admin/exhibitions', requireAdmin, (_req, res) => {
    res.json({ exhibitions: getAllExhibitionsAdmin() });
  });

  app.put('/api/admin/exhibitions', requireAdmin, (req, res) => {
    const parsed = exhibitionPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid exhibition structure.', details: parsed.error.flatten() });
      return;
    }
    const saved = upsertExhibition({
      ...parsed.data,
      environmentConfig: {
        ...parsed.data.environmentConfig,
        lightTintHex:
          parsed.data.environmentConfig.lightTintHex || parsed.data.environmentConfig.accentHex,
      },
    });
    res.json({ exhibition: saved });
  });

  app.delete('/api/admin/exhibitions/:id', requireAdmin, (req, res) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const deleted = deleteExhibition(id);
    res.json({ deleted });
  });

  app.put('/api/admin/exhibitions/:id/artifacts', requireAdmin, (req, res) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const saved = upsertArtifact(id, req.body);
    if (!saved) {
      res.status(404).json({ error: 'Exhibition not found.' });
      return;
    }
    res.json({ artifact: saved });
  });

  app.get('/api/admin/analytics', requireAdmin, (_req, res) => {
    res.json({ analytics: computePrivacySafeAnalytics() });
  });

  // Mount Vite middleware in development or serve built dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Museum of Unlived Lives listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { SEED_EXHIBITIONS } from '../src/data/exhibitions';
import type {
  AlternativeLifeNarrative,
  Artifact,
  ArtifactDiscoveryState,
  Exhibition,
  JournalEntry,
  MuseumAnalyticsSummary,
  UserProfile,
} from '../src/types/museum';

interface StoredUser {
  id: string;
  email: string;
  displayName: string;
  role: 'visitor' | 'admin';
  passwordHash: string;
  salt: string;
  createdAt: string;
}

interface StoredSessionRecord {
  id: string;
  sessionToken: string;
  userId: string | null;
  startedAt: string;
  lastActivityAt: string;
  completedAt: string | null;
  visitorMode: 'spatial' | 'directory';
  audioUsed: boolean;
  visitedExhibitions: string[];
  completedExhibitions: string[];
  exhibitionTimeSpent: Record<string, number>;
  exhibitionChoices: Record<string, string>;
  artifactStates: Record<string, ArtifactDiscoveryState>;
}

interface StoredReflection extends JournalEntry {
  ownerKey: string; // "user:<id>" or "session:<token>"
}

interface StoredAlternativeLife extends AlternativeLifeNarrative {
  ownerKey: string;
}

interface MuseumDatabase {
  schemaVersion?: number;
  exhibitions: Exhibition[];
  users: StoredUser[];
  sessions: Record<string, StoredSessionRecord>;
  reflections: StoredReflection[];
  alternativeLives: StoredAlternativeLife[];
  adminPasscodeHash: string | null;
  adminPasscodeSalt: string | null;
}

const CURRENT_SCHEMA_VERSION = 2;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'museum.db.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function createInitialDatabase(): MuseumDatabase {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exhibitions: structuredClone(SEED_EXHIBITIONS),
    users: [],
    sessions: {},
    reflections: [],
    alternativeLives: [],
    adminPasscodeHash: null,
    adminPasscodeSalt: null,
  };
}

let dbCache: MuseumDatabase | null = null;

export function loadDatabase(): MuseumDatabase {
  if (dbCache) return dbCache;
  ensureDataDir();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as MuseumDatabase;
      if (
        !Array.isArray(parsed.exhibitions) ||
        parsed.exhibitions.length === 0 ||
        (parsed.schemaVersion ?? 1) < CURRENT_SCHEMA_VERSION
      ) {
        parsed.exhibitions = structuredClone(SEED_EXHIBITIONS);
        parsed.schemaVersion = CURRENT_SCHEMA_VERSION;
        dbCache = parsed;
        saveDatabase();
        return dbCache;
      }
      dbCache = parsed;
      return dbCache;
    } catch {
      dbCache = createInitialDatabase();
      saveDatabase();
      return dbCache;
    }
  }
  dbCache = createInitialDatabase();
  saveDatabase();
  return dbCache;
}

export function saveDatabase(): void {
  if (!dbCache) return;
  ensureDataDir();
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(dbCache, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_PATH);
}

export function hashSecret(secret: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifySecret(secret: string, storedHash: string, salt: string): boolean {
  const { hash } = hashSecret(secret, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Ephemeral fallback secret for token signing when env var is not set
const SIGNING_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

export interface AuthTokenPayload {
  sub: string;
  role: 'visitor' | 'admin';
  email: string;
  exp: number;
}

export function signToken(payload: Omit<AuthTokenPayload, 'exp'>, ttlHours = 72): string {
  const fullPayload: AuthTokenPayload = {
    ...payload,
    exp: Date.now() + ttlHours * 3600 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SIGNING_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expected = crypto.createHmac('sha256', SIGNING_SECRET).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AuthTokenPayload;
    if (decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function getOrCreateSession(sessionToken: string, userId: string | null = null): StoredSessionRecord {
  const db = loadDatabase();
  const existing = db.sessions[sessionToken];
  if (existing) {
    existing.lastActivityAt = new Date().toISOString();
    if (userId && !existing.userId) {
      existing.userId = userId;
    }
    saveDatabase();
    return existing;
  }
  const created: StoredSessionRecord = {
    id: crypto.randomUUID(),
    sessionToken,
    userId,
    startedAt: new Date().toISOString(),
    lastActivityAt: new Date().toISOString(),
    completedAt: null,
    visitorMode: 'spatial',
    audioUsed: false,
    visitedExhibitions: [],
    completedExhibitions: [],
    exhibitionTimeSpent: {},
    exhibitionChoices: {},
    artifactStates: {},
  };
  db.sessions[sessionToken] = created;
  saveDatabase();
  return created;
}

export function getPublicExhibitions(): Exhibition[] {
  const db = loadDatabase();
  return [...db.exhibitions]
    .filter((e) => e.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getAllExhibitionsAdmin(): Exhibition[] {
  const db = loadDatabase();
  return [...db.exhibitions].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function upsertExhibition(exhibition: Exhibition): Exhibition {
  const db = loadDatabase();
  const idx = db.exhibitions.findIndex((e) => e.id === exhibition.id);
  if (idx >= 0) {
    db.exhibitions[idx] = exhibition;
  } else {
    db.exhibitions.push(exhibition);
  }
  saveDatabase();
  return exhibition;
}

export function deleteExhibition(exhibitionId: string): boolean {
  const db = loadDatabase();
  const prevLen = db.exhibitions.length;
  db.exhibitions = db.exhibitions.filter((e) => e.id !== exhibitionId);
  if (db.exhibitions.length !== prevLen) {
    saveDatabase();
    return true;
  }
  return false;
}

export function upsertArtifact(exhibitionId: string, artifact: Artifact): Artifact | null {
  const db = loadDatabase();
  const exh = db.exhibitions.find((e) => e.id === exhibitionId);
  if (!exh) return null;
  const idx = exh.artifacts.findIndex((a) => a.id === artifact.id);
  if (idx >= 0) {
    exh.artifacts[idx] = artifact;
  } else {
    exh.artifacts.push(artifact);
  }
  exh.artifacts.sort((a, b) => a.sortOrder - b.sortOrder);
  saveDatabase();
  return artifact;
}

export function getOwnerReflections(ownerKey: string): JournalEntry[] {
  const db = loadDatabase();
  return db.reflections
    .filter((r) => r.ownerKey === ownerKey)
    .map(({ ownerKey: _ignored, ...entry }) => entry)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function saveOwnerReflection(ownerKey: string, entry: JournalEntry): JournalEntry {
  const db = loadDatabase();
  const idx = db.reflections.findIndex((r) => r.id === entry.id && r.ownerKey === ownerKey);
  const stored: StoredReflection = { ...entry, ownerKey };
  if (idx >= 0) {
    db.reflections[idx] = stored;
  } else {
    db.reflections.unshift(stored);
  }
  saveDatabase();
  return entry;
}

export function deleteOwnerReflection(ownerKey: string, id: string): boolean {
  const db = loadDatabase();
  const prevLen = db.reflections.length;
  db.reflections = db.reflections.filter((r) => !(r.id === id && r.ownerKey === ownerKey));
  if (db.reflections.length !== prevLen) {
    saveDatabase();
    return true;
  }
  return false;
}

export function getOwnerAlternativeLives(ownerKey: string): AlternativeLifeNarrative[] {
  const db = loadDatabase();
  return db.alternativeLives
    .filter((item) => item.ownerKey === ownerKey)
    .map(({ ownerKey: _ignored, ...item }) => item)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function saveOwnerAlternativeLife(ownerKey: string, narrative: AlternativeLifeNarrative): void {
  const db = loadDatabase();
  db.alternativeLives.unshift({ ...narrative, ownerKey });
  saveDatabase();
}

export function registerVisitorUser(email: string, password: string, displayName: string): UserProfile | { error: string } {
  const db = loadDatabase();
  const normalized = email.trim().toLowerCase();
  if (db.users.some((u) => u.email === normalized)) {
    return { error: 'An account with this email already exists.' };
  }
  const { hash, salt } = hashSecret(password);
  const user: StoredUser = {
    id: crypto.randomUUID(),
    email: normalized,
    displayName: displayName.trim() || 'Visitor',
    role: 'visitor',
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveDatabase();
  return { id: user.id, email: user.email, displayName: user.displayName, role: user.role };
}

export function loginVisitorUser(email: string, password: string): UserProfile | null {
  const db = loadDatabase();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email === normalized);
  if (!user) return null;
  if (!verifySecret(password, user.passwordHash, user.salt)) return null;
  return { id: user.id, email: user.email, displayName: user.displayName, role: user.role };
}

export function getAdminAuthStatus(): { configuredViaEnv: boolean; claimed: boolean } {
  const db = loadDatabase();
  return {
    configuredViaEnv: Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0),
    claimed: Boolean(db.adminPasscodeHash && db.adminPasscodeSalt),
  };
}

export function claimAdminPasscode(passcode: string): boolean {
  const db = loadDatabase();
  if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
    return false;
  }
  if (db.adminPasscodeHash) {
    return false;
  }
  const { hash, salt } = hashSecret(passcode);
  db.adminPasscodeHash = hash;
  db.adminPasscodeSalt = salt;
  saveDatabase();
  return true;
}

export function verifyAdminPasscode(passcode: string): boolean {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPasscode);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const db = loadDatabase();
  if (!db.adminPasscodeHash || !db.adminPasscodeSalt) return false;
  return verifySecret(passcode, db.adminPasscodeHash, db.adminPasscodeSalt);
}

export function computePrivacySafeAnalytics(): MuseumAnalyticsSummary {
  const db = loadDatabase();
  const sessions = Object.values(db.sessions);
  const totalSessions = sessions.length;

  let totalExhibitionEntries = 0;
  let totalArtifactDiscoveries = 0;
  let totalDuration = 0;
  let spatialCount = 0;
  let directoryCount = 0;
  let audioUsers = 0;

  const exhVisits: Record<string, number> = {};
  const exhCompletions: Record<string, number> = {};
  const exhTime: Record<string, number> = {};
  const artDiscoveries: Record<string, number> = {};

  for (const s of sessions) {
    if (s.visitorMode === 'directory') directoryCount += 1;
    else spatialCount += 1;
    if (s.audioUsed) audioUsers += 1;

    for (const exhId of s.visitedExhibitions) {
      exhVisits[exhId] = (exhVisits[exhId] || 0) + 1;
      totalExhibitionEntries += 1;
    }
    for (const exhId of s.completedExhibitions) {
      exhCompletions[exhId] = (exhCompletions[exhId] || 0) + 1;
    }
    for (const [exhId, sec] of Object.entries(s.exhibitionTimeSpent)) {
      exhTime[exhId] = (exhTime[exhId] || 0) + sec;
      totalDuration += sec;
    }
    for (const [artId, state] of Object.entries(s.artifactStates)) {
      if (state !== 'undiscovered') {
        artDiscoveries[artId] = (artDiscoveries[artId] || 0) + 1;
        totalArtifactDiscoveries += 1;
      }
    }
  }

  const exhibitionStats = db.exhibitions
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((exh) => {
      const visits = exhVisits[exh.id] || 0;
      const completions = exhCompletions[exh.id] || 0;
      const timeSum = exhTime[exh.id] || 0;
      return {
        exhibitionId: exh.id,
        title: exh.title,
        visits,
        completions,
        avgTimeSpent: visits > 0 ? Math.round(timeSum / visits) : 0,
      };
    });

  const artifactIndex = new Map<string, { title: string; exhibitionTitle: string }>();
  for (const exh of db.exhibitions) {
    for (const art of exh.artifacts) {
      artifactIndex.set(art.id, { title: art.title, exhibitionTitle: exh.title });
    }
  }

  const topArtifacts = Object.entries(artDiscoveries)
    .map(([artifactId, discoveries]) => {
      const meta = artifactIndex.get(artifactId);
      return {
        artifactId,
        title: meta?.title ?? artifactId,
        exhibitionTitle: meta?.exhibitionTitle ?? 'Gallery',
        discoveries,
      };
    })
    .sort((a, b) => b.discoveries - a.discoveries)
    .slice(0, 8);

  return {
    totalSessions,
    totalExhibitionEntries,
    totalArtifactDiscoveries,
    averageDurationSeconds: totalSessions > 0 ? Math.round(totalDuration / totalSessions) : 0,
    exhibitionStats,
    topArtifacts,
    navigationModes: {
      spatial: spatialCount,
      directory: directoryCount,
    },
    audioUsageRate: totalSessions > 0 ? Math.round((audioUsers / totalSessions) * 100) : 0,
  };
}

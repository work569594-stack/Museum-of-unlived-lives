import { create } from 'zustand';
import { SEED_EXHIBITIONS } from '../data/exhibitions';
import { museumAudio } from '../lib/audio/audioEngine';
import type {
  AlternativeLifeInput,
  AlternativeLifeNarrative,
  ArtifactDiscoveryState,
  AudioPreferences,
  Exhibition,
  JournalEntry,
  MuseumStage,
  UserProfile,
  VisitorProgress,
} from '../types/museum';

const LOCAL_STORAGE_KEY = 'museum_unlived_lives_v2';

interface PersistedGuestState {
  sessionToken: string;
  progress: VisitorProgress;
  journal: JournalEntry[];
  alternativeLives: AlternativeLifeNarrative[];
  audio: AudioPreferences;
  reducedMotion: boolean;
  navigationMode: 'spatial' | 'directory';
}

function generateSessionToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function loadGuestState(): PersistedGuestState {
  const defaults: PersistedGuestState = {
    sessionToken: generateSessionToken(),
    progress: {
      visitedExhibitions: [],
      completedExhibitions: [],
      secretStamps: [],
      lobbyVisits: 0,
      exhibitionTimeSpent: {},
      exhibitionChoices: {},
      artifactStates: {},
    },
    journal: [],
    alternativeLives: [],
    audio: {
      enabled: false,
      muted: false,
      masterVolume: 0.72,
      musicVolume: 0.38,
      ambientVolume: 0.62,
      effectsVolume: 0.55,
    },
    reducedMotion:
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    navigationMode: 'directory',
  };

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedGuestState>;
    return {
      ...defaults,
      ...parsed,
      progress: {
        ...defaults.progress,
        ...(parsed.progress || {}),
        secretStamps: parsed.progress?.secretStamps || [],
        lobbyVisits: parsed.progress?.lobbyVisits || 0,
      },
      audio: { ...defaults.audio, ...(parsed.audio || {}), enabled: false },
    };
  } catch {
    return defaults;
  }
}

function saveGuestState(state: PersistedGuestState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

interface MuseumStoreState {
  stage: MuseumStage;
  activeExhibitionSlug: string | null;
  exhibitions: Exhibition[];
  exhibitionsLoaded: boolean;
  sessionToken: string;
  progress: VisitorProgress;
  journal: JournalEntry[];
  alternativeLives: AlternativeLifeNarrative[];
  audio: AudioPreferences;
  reducedMotion: boolean;
  navigationMode: 'spatial' | 'directory';

  user: UserProfile | null;
  authToken: string | null;
  adminToken: string | null;

  initialize: () => Promise<void>;
  setStage: (stage: MuseumStage, exhibitionSlug?: string | null) => void;
  enterMuseum: (withSound: boolean) => void;
  setNavigationMode: (mode: 'spatial' | 'directory') => void;
  setReducedMotion: (val: boolean) => void;
  updateAudio: (partial: Partial<AudioPreferences>) => void;
  enableAudioFromGesture: () => void;

  visitExhibition: (exhibitionId: string) => void;
  recordTimeSpent: (exhibitionId: string, seconds: number) => void;
  updateArtifactState: (artifactId: string, nextState: ArtifactDiscoveryState) => void;
  unlockSecretStamp: (secretId: string) => void;
  makeExhibitionChoice: (exhibitionId: string, choiceId: string) => void;
  selectPassageForReceipt: (passage: string) => void;

  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'privacyMode' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<JournalEntry>;
  removeJournalEntry: (id: string) => Promise<void>;
  generateAlternativeLifeNarrative: (input: AlternativeLifeInput) => Promise<AlternativeLifeNarrative>;

  loginVisitor: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerVisitor: (email: string, password: string, displayName: string) => Promise<{ ok: boolean; error?: string }>;
  logoutVisitor: () => void;
  setAdminToken: (token: string | null) => void;
  refreshExhibitions: () => Promise<void>;
  resetJourney: () => void;
}

const initialGuest = loadGuestState();

function persistSnapshot(get: () => MuseumStoreState): void {
  const s = get();
  saveGuestState({
    sessionToken: s.sessionToken,
    progress: s.progress,
    journal: s.journal,
    alternativeLives: s.alternativeLives,
    audio: s.audio,
    reducedMotion: s.reducedMotion,
    navigationMode: s.navigationMode,
  });
}

async function syncServerSession(
  s: MuseumStoreState,
  payload: Record<string, unknown>
): Promise<void> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (s.authToken) headers.Authorization = `Bearer ${s.authToken}`;
    await fetch('/api/session/sync', {
      method: 'POST',
      headers,
      body: JSON.stringify({ sessionToken: s.sessionToken, ...payload }),
    });
  } catch {
    // Graceful offline/demo fallback
  }
}

export const useMuseumStore = create<MuseumStoreState>((set, get) => ({
  stage: 'threshold',
  activeExhibitionSlug: null,
  exhibitions: SEED_EXHIBITIONS,
  exhibitionsLoaded: false,
  sessionToken: initialGuest.sessionToken,
  progress: initialGuest.progress,
  journal: initialGuest.journal,
  alternativeLives: initialGuest.alternativeLives,
  audio: initialGuest.audio,
  reducedMotion: initialGuest.reducedMotion,
  navigationMode: initialGuest.navigationMode,

  user: null,
  authToken: null,
  adminToken: null,

  initialize: async () => {
    try {
      const res = await fetch('/api/exhibitions');
      if (res.ok) {
        const data = (await res.json()) as { exhibitions?: Exhibition[] };
        if (Array.isArray(data.exhibitions) && data.exhibitions.length > 0) {
          set({ exhibitions: data.exhibitions, exhibitionsLoaded: true });
          return;
        }
      }
    } catch {
      // Fallback to bundled seed exhibitions
    }
    set({ exhibitionsLoaded: true });
  },

  refreshExhibitions: async () => {
    try {
      const res = await fetch('/api/exhibitions');
      if (res.ok) {
        const data = (await res.json()) as { exhibitions?: Exhibition[] };
        if (Array.isArray(data.exhibitions) && data.exhibitions.length > 0) {
          set({ exhibitions: data.exhibitions });
        }
      }
    } catch {
      // Ignore
    }
  },

  setStage: (stage, exhibitionSlug = null) => {
    set({ stage, activeExhibitionSlug: exhibitionSlug });
    const state = get();
    if (stage === 'lobby') {
      const nextVisits = (state.progress.lobbyVisits || 0) + 1;
      set({
        progress: {
          ...state.progress,
          lobbyVisits: nextVisits,
        },
      });
      persistSnapshot(get);
      museumAudio.transitionToPreset('lobby');
    } else if (stage === 'exit') {
      museumAudio.transitionToPreset('exit');
    } else if (stage === 'exhibition' && exhibitionSlug) {
      const exh = state.exhibitions.find((e) => e.slug === exhibitionSlug);
      if (exh) {
        museumAudio.playSfx('door');
        museumAudio.transitionToPreset(exh.soundscape);
        state.visitExhibition(exh.id);
      }
    }
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  },

  enterMuseum: (withSound) => {
    const nextAudio: AudioPreferences = {
      ...get().audio,
      enabled: withSound,
      muted: !withSound && get().audio.muted,
    };
    set({
      audio: nextAudio,
      stage: 'lobby',
      progress: {
        ...get().progress,
        lobbyVisits: (get().progress.lobbyVisits || 0) + 1,
      },
    });
    if (withSound) {
      museumAudio.initFromUserGesture(nextAudio);
      museumAudio.playSfx('door');
      museumAudio.transitionToPreset('lobby');
      void syncServerSession(get(), { audioUsed: true });
    }
    persistSnapshot(get);
  },

  setNavigationMode: (mode) => {
    set({ navigationMode: mode });
    persistSnapshot(get);
    void syncServerSession(get(), { visitorMode: mode });
  },

  setReducedMotion: (val) => {
    set({ reducedMotion: val });
    persistSnapshot(get);
  },

  enableAudioFromGesture: () => {
    const nextAudio: AudioPreferences = { ...get().audio, enabled: true, muted: false };
    set({ audio: nextAudio });
    museumAudio.initFromUserGesture(nextAudio);
    const state = get();
    if (state.stage === 'exhibition' && state.activeExhibitionSlug) {
      const exh = state.exhibitions.find((e) => e.slug === state.activeExhibitionSlug);
      if (exh) museumAudio.transitionToPreset(exh.soundscape);
    } else if (state.stage === 'exit') {
      museumAudio.transitionToPreset('exit');
    } else {
      museumAudio.transitionToPreset('lobby');
    }
    persistSnapshot(get);
    void syncServerSession(get(), { audioUsed: true });
  },

  updateAudio: (partial) => {
    const nextAudio: AudioPreferences = { ...get().audio, ...partial };
    set({ audio: nextAudio });
    if (nextAudio.enabled) {
      museumAudio.initFromUserGesture(nextAudio);
    } else {
      museumAudio.applyPreferences(nextAudio);
    }
    persistSnapshot(get);
  },

  visitExhibition: (exhibitionId) => {
    const prev = get().progress;
    if (!prev.visitedExhibitions.includes(exhibitionId)) {
      set({
        progress: {
          ...prev,
          visitedExhibitions: [...prev.visitedExhibitions, exhibitionId],
        },
      });
      persistSnapshot(get);
    }
    void syncServerSession(get(), { visitedExhibitionId: exhibitionId });
  },

  recordTimeSpent: (exhibitionId, seconds) => {
    if (seconds <= 0) return;
    const prev = get().progress;
    const nextTime = (prev.exhibitionTimeSpent[exhibitionId] || 0) + seconds;
    set({
      progress: {
        ...prev,
        exhibitionTimeSpent: {
          ...prev.exhibitionTimeSpent,
          [exhibitionId]: nextTime,
        },
      },
    });
    persistSnapshot(get);
    void syncServerSession(get(), { timeDelta: { exhibitionId, seconds } });
  },

  updateArtifactState: (artifactId, nextState) => {
    const prev = get().progress;
    const rank: Record<ArtifactDiscoveryState, number> = {
      undiscovered: 0,
      discovered: 1,
      examined: 2,
      completed: 3,
    };
    const current = prev.artifactStates[artifactId] || 'undiscovered';
    if (rank[nextState] <= rank[current]) return;

    const updatedStates = { ...prev.artifactStates, [artifactId]: nextState };
    const exh = get().exhibitions.find((e) => e.artifacts.some((a) => a.id === artifactId));
    let completedExhibitions = prev.completedExhibitions;
    let newlyCompletedId: string | undefined;

    if (exh) {
      const allExamined = exh.artifacts.every((a) => {
        const st = updatedStates[a.id] || 'undiscovered';
        return st === 'examined' || st === 'completed';
      });
      if (allExamined && !completedExhibitions.includes(exh.id)) {
        completedExhibitions = [...completedExhibitions, exh.id];
        newlyCompletedId = exh.id;
      }
    }

    set({
      progress: {
        ...prev,
        artifactStates: updatedStates,
        completedExhibitions,
      },
    });
    persistSnapshot(get);
    void syncServerSession(get(), {
      artifactUpdate: { artifactId, state: nextState },
      ...(newlyCompletedId ? { completedExhibitionId: newlyCompletedId } : {}),
    });
  },

  unlockSecretStamp: (secretId) => {
    const prev = get().progress;
    if (prev.secretStamps.includes(secretId)) return;
    museumAudio.playSfx('secret');
    set({
      progress: {
        ...prev,
        secretStamps: [...prev.secretStamps, secretId],
      },
    });
    persistSnapshot(get);
  },

  makeExhibitionChoice: (exhibitionId, choiceId) => {
    const prev = get().progress;
    const completedExhibitions = prev.completedExhibitions.includes(exhibitionId)
      ? prev.completedExhibitions
      : [...prev.completedExhibitions, exhibitionId];

    set({
      progress: {
        ...prev,
        exhibitionChoices: { ...prev.exhibitionChoices, [exhibitionId]: choiceId },
        completedExhibitions,
      },
    });
    museumAudio.playSfx('choice');
    persistSnapshot(get);
    void syncServerSession(get(), {
      choice: { exhibitionId, choiceId },
      completedExhibitionId: exhibitionId,
    });
  },

  selectPassageForReceipt: (passage) => {
    set({
      progress: {
        ...get().progress,
        selectedPassage: passage,
      },
    });
    persistSnapshot(get);
  },

  addJournalEntry: async (entry) => {
    const now = new Date().toISOString();
    const localEntry: JournalEntry = {
      id: entry.id || crypto.randomUUID(),
      entryType: entry.entryType,
      exhibitionId: entry.exhibitionId,
      exhibitionTitle: entry.exhibitionTitle,
      title: entry.title,
      content: entry.content,
      privacyMode: 'private',
      createdAt: now,
      updatedAt: now,
    };

    const s = get();
    const existingIdx = s.journal.findIndex((j) => j.id === localEntry.id);
    const nextJournal =
      existingIdx >= 0
        ? s.journal.map((j) => (j.id === localEntry.id ? { ...localEntry, createdAt: j.createdAt } : j))
        : [localEntry, ...s.journal];

    set({ journal: nextJournal });
    persistSnapshot(get);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-session-token': s.sessionToken,
      };
      if (s.authToken) headers.Authorization = `Bearer ${s.authToken}`;
      await fetch('/api/journal', {
        method: 'POST',
        headers,
        body: JSON.stringify(localEntry),
      });
    } catch {
      // Local private persistence remains intact
    }

    return localEntry;
  },

  removeJournalEntry: async (id) => {
    const s = get();
    set({ journal: s.journal.filter((j) => j.id !== id) });
    persistSnapshot(get);
    try {
      const headers: Record<string, string> = { 'x-session-token': s.sessionToken };
      if (s.authToken) headers.Authorization = `Bearer ${s.authToken}`;
      await fetch(`/api/journal/${encodeURIComponent(id)}`, { method: 'DELETE', headers });
    } catch {
      // Ignore
    }
  },

  generateAlternativeLifeNarrative: async (input) => {
    const s = get();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-session-token': s.sessionToken,
    };
    if (s.authToken) headers.Authorization = `Bearer ${s.authToken}`;

    const res = await fetch('/api/alternative-life/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errData.error || 'Could not generate alternative narrative.');
    }

    const data = (await res.json()) as { narrative: AlternativeLifeNarrative };
    set({ alternativeLives: [data.narrative, ...get().alternativeLives] });
    persistSnapshot(get);
    return data.narrative;
  },

  loginVisitor: async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { user?: UserProfile; token?: string; error?: string };
      if (!res.ok || !data.user || !data.token) {
        return { ok: false, error: data.error || 'Sign in failed.' };
      }
      set({ user: data.user, authToken: data.token });

      const journalRes = await fetch('/api/journal', {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      if (journalRes.ok) {
        const jData = (await journalRes.json()) as { entries?: JournalEntry[] };
        if (Array.isArray(jData.entries) && jData.entries.length > 0) {
          const merged = [...jData.entries];
          for (const local of get().journal) {
            if (!merged.some((m) => m.id === local.id)) merged.push(local);
          }
          set({ journal: merged });
          persistSnapshot(get);
        }
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while signing in.' };
    }
  },

  registerVisitor: async (email, password, displayName) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName }),
      });
      const data = (await res.json()) as { user?: UserProfile; token?: string; error?: string };
      if (!res.ok || !data.user || !data.token) {
        return { ok: false, error: data.error || 'Registration failed.' };
      }
      set({ user: data.user, authToken: data.token });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while creating account.' };
    }
  },

  logoutVisitor: () => {
    set({ user: null, authToken: null });
  },

  setAdminToken: (token) => {
    set({ adminToken: token });
  },

  resetJourney: () => {
    const newSessionToken = generateSessionToken();
    set({
      stage: 'threshold',
      activeExhibitionSlug: null,
      sessionToken: newSessionToken,
      progress: {
        visitedExhibitions: [],
        completedExhibitions: [],
        secretStamps: [],
        lobbyVisits: 0,
        exhibitionTimeSpent: {},
        exhibitionChoices: {},
        artifactStates: {},
      },
    });
    persistSnapshot(get);
  },
}));

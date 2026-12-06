export type MuseumStage =
  | 'threshold'
  | 'lobby'
  | 'exhibition'
  | 'alternative-life'
  | 'journal'
  | 'mirror'
  | 'exit'
  | 'admin';

export type ArtifactType =
  | 'letter'
  | 'photograph'
  | 'audio_recording'
  | 'object'
  | 'transcript'
  | 'timeline'
  | 'clock'
  | 'telephone';

export type ArtifactDiscoveryState =
  | 'undiscovered'
  | 'discovered'
  | 'examined'
  | 'completed';

export type SoundscapePreset =
  | 'lobby'
  | 'city'
  | 'unsaid'
  | 'almost-loved'
  | 'afraid-to-choose'
  | 'ordinary-life'
  | 'didnt-give-up'
  | 'childhood-house'
  | 'missed-call'
  | 'prove-nothing'
  | 'last-room'
  | 'secret-hallway'
  | 'exit';

export interface TitlePart {
  text: string;
  italic?: boolean;
}

export interface ArtifactFragment {
  id: string;
  label: string;
  text: string;
}

export interface Artifact {
  id: string;
  exhibitionId: string;
  accessionNumber: string;
  title: string;
  subtitle: string;
  artifactType: ArtifactType;
  description: string;
  narrativeContent: string;
  hiddenNote?: string;
  redactedLine?: string;
  crossedWord?: { crossed: string; truer: string; contextAfter: string };
  audioCueDescription?: string;
  audioFrequency?: number;
  fragments?: ArtifactFragment[];
  interactivePrompt?: string;
  rotatable?: boolean;
  connectedFromExhibitionId?: string;
  connectedHint?: string;
  sortOrder: number;
}

export interface SecretArtifactConfig {
  id: string;
  exhibitionId: string;
  triggerType: 'wait_20s' | 'click_lamp' | 'click_window' | 'click_clock' | 'click_instrument' | 'click_threshold';
  triggerHint: string;
  unlockLabel: string;
  title: string;
  accessionNumber: string;
  narrativeContent: string;
  stampTitle: string;
}

export interface VisitorChoiceOption {
  id: string;
  label: string;
  outcomeTitle: string;
  outcomeText: string;
}

export interface ExhibitionEnvironmentConfig {
  accentHex: string;
  lightTintHex: string;
  fogHex: string;
  ambientTone: 'rain' | 'tungsten' | 'cafe' | 'spotlight' | 'garden' | 'workshop' | 'hearth' | 'wire' | 'pine' | 'mirror' | 'hallway';
  architecturalSymbol: 'arch' | 'chairs' | 'window' | 'stage' | 'doorway' | 'compass' | 'clock' | 'receiver' | 'horizon' | 'mirror' | 'key';
  lightDirection: string;
  roomLabel: string;
}

export interface Exhibition {
  id: string;
  slug: string;
  roomNumber: string;
  title: string;
  styledTitle?: TitlePart[];
  subtitle: string;
  premise: string;
  openingPassage: string;
  narrative: string[];
  closingLine: string;
  reflectionPrompt: string;
  choicePrompt: string;
  choices: VisitorChoiceOption[];
  coverImage?: string;
  environmentConfig: ExhibitionEnvironmentConfig;
  soundscape: SoundscapePreset;
  themeTag: string;
  published: boolean;
  sortOrder: number;
  allowUnsentMessage?: boolean;
  allowMemoryAssociation?: boolean;
  isLastRoom?: boolean;
  isSecretRoom?: boolean;
  secretArtifact?: SecretArtifactConfig;
  artifacts: Artifact[];
}

export interface JournalEntry {
  id: string;
  entryType: 'reflection' | 'unsent_letter' | 'exhibition_note' | 'memory_association' | 'alternative_life' | 'fragment';
  exhibitionId?: string;
  exhibitionTitle?: string;
  title: string;
  content: string;
  privacyMode: 'private';
  createdAt: string;
  updatedAt: string;
}

export interface AlternativeLifeInput {
  decisionCrossesMind?: string;
  childhoodDream?: string;
  walkedAwayFrom?: string;
  placeAlwaysWanted?: string;
  pursueWithoutJudgment?: string;
}

export interface AlternativeLifeNarrative {
  id: string;
  title: string;
  timelineLabel: string;
  place: string;
  pursuit: string;
  connection: string;
  unexpectedEvent: string;
  difficultConsequence: string;
  ordinaryMoment: string;
  whatWasLost: string;
  closingPassage: string;
  generationProvider: 'gemini-4-hydrogen' | 'curated-fallback';
  inputData: AlternativeLifeInput;
  createdAt: string;
}

export interface AudioPreferences {
  enabled: boolean;
  muted: boolean;
  masterVolume: number;
  musicVolume: number;
  ambientVolume: number;
  effectsVolume: number;
}

export interface VisitorProgress {
  visitedExhibitions: string[];
  completedExhibitions: string[];
  secretStamps: string[];
  lobbyVisits: number;
  exhibitionTimeSpent: Record<string, number>;
  exhibitionChoices: Record<string, string>;
  artifactStates: Record<string, ArtifactDiscoveryState>;
  selectedPassage?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: 'visitor' | 'admin';
}

export interface MuseumAnalyticsSummary {
  totalSessions: number;
  totalExhibitionEntries: number;
  totalArtifactDiscoveries: number;
  averageDurationSeconds: number;
  exhibitionStats: Array<{
    exhibitionId: string;
    title: string;
    visits: number;
    completions: number;
    avgTimeSpent: number;
  }>;
  topArtifacts: Array<{
    artifactId: string;
    title: string;
    exhibitionTitle: string;
    discoveries: number;
  }>;
  navigationModes: {
    spatial: number;
    directory: number;
  };
  audioUsageRate: number;
}

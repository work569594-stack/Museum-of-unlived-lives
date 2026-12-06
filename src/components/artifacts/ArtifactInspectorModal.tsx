import { useEffect, useState } from 'react';
import { X, Volume2, RotateCw, BookmarkPlus, Check, Link2 } from 'lucide-react';
import type { Artifact, Exhibition } from '../../types/museum';
import { museumAudio } from '../../lib/audio/audioEngine';
import { useMuseumStore } from '../../stores/useMuseumStore';
import { CrossedTruthWord, RedactedBar } from '../typography/TypographicEffects';

interface ArtifactInspectorModalProps {
  artifact: Artifact;
  exhibition: Exhibition;
  onClose: () => void;
}

export function ArtifactInspectorModal({
  artifact,
  exhibition,
  onClose,
}: ArtifactInspectorModalProps) {
  const exhibitions = useMuseumStore((s) => s.exhibitions);
  const visitedExhibitions = useMuseumStore((s) => s.progress.visitedExhibitions);
  const updateArtifactState = useMuseumStore((s) => s.updateArtifactState);
  const addJournalEntry = useMuseumStore((s) => s.addJournalEntry);
  const selectPassageForReceipt = useMuseumStore((s) => s.selectPassageForReceipt);
  const audioEnabled = useMuseumStore((s) => s.audio.enabled);
  const enableAudioFromGesture = useMuseumStore((s) => s.enableAudioFromGesture);

  const [revealNote, setRevealNote] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dragOriginX, setDragOriginX] = useState(0);

  const [privateInput, setPrivateInput] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [fragmentSaved, setFragmentSaved] = useState(false);
  const [audioPlayed, setAudioPlayed] = useState(false);

  const connectedRoom = artifact.connectedFromExhibitionId
    ? exhibitions.find((e) => e.id === artifact.connectedFromExhibitionId)
    : null;
  const connectedRoomVisited = connectedRoom ? visitedExhibitions.includes(connectedRoom.id) : false;

  useEffect(() => {
    updateArtifactState(artifact.id, 'examined');
    if (artifact.artifactType === 'letter' || artifact.artifactType === 'transcript') {
      museumAudio.playSfx('letter');
    } else {
      museumAudio.playSfx('artifact', artifact.audioFrequency);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [artifact, onClose, updateArtifactState]);

  const handlePlayArtifactSound = () => {
    if (!audioEnabled) enableAudioFromGesture();
    museumAudio.playSfx('chime', artifact.audioFrequency ?? 293.66);
    setAudioPlayed(true);
    updateArtifactState(artifact.id, 'completed');
  };

  const handleSavePassage = async () => {
    await addJournalEntry({
      entryType: 'fragment',
      exhibitionId: exhibition.id,
      exhibitionTitle: exhibition.title,
      title: `${artifact.title} · Room ${exhibition.roomNumber}`,
      content: artifact.narrativeContent,
    });
    selectPassageForReceipt(artifact.narrativeContent);
    setFragmentSaved(true);
  };

  const handleSavePrivateMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privateInput.trim()) return;
    await addJournalEntry({
      entryType: exhibition.allowUnsentMessage ? 'unsent_letter' : 'memory_association',
      exhibitionId: exhibition.id,
      exhibitionTitle: exhibition.title,
      title: exhibition.allowUnsentMessage
        ? `Unsent Note · ${exhibition.title}`
        : `Memory from ${artifact.title}`,
      content: privateInput.trim(),
    });
    updateArtifactState(artifact.id, 'completed');
    setSavedNotice(true);
    setPrivateInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="artifact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090909]/90 p-4 sm:p-8 overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl border border-[#282724] bg-[#141414] text-[#E7E0D4] my-auto">
        {/* Museum Label Top Bar */}
        <div className="flex items-center justify-between border-b border-[#282724] px-6 py-4">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#77736B]">
            <span className="text-[#B39A70]">{artifact.accessionNumber}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close object view"
            className="p-1.5 text-[#77736B] hover:text-[#E7E0D4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-10 space-y-7">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
              {artifact.subtitle}
            </p>
            <h2 id="artifact-modal-title" className="font-display text-3xl sm:text-4xl font-light text-[#F2EFEA] mt-2">
              {artifact.title}
            </h2>
            <p className="mt-3 text-sm text-[#E7E0D4]/75 leading-relaxed">{artifact.description}</p>
          </div>

          {/* Connected Object Callout across rooms */}
          {artifact.connectedHint && (
            <div className="border-l-2 border-[#B39A70] bg-[#11100D] px-4 py-3 flex items-start gap-3">
              <Link2 className="w-4 h-4 text-[#B39A70] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70]">
                  {connectedRoom
                    ? connectedRoomVisited
                      ? `Seen before in Room ${connectedRoom.roomNumber}`
                      : `From Room ${connectedRoom.roomNumber}`
                    : 'Connected Object'}
                </p>
                <p className="text-[#E7E0D4]/85 mt-1">{artifact.connectedHint}</p>
              </div>
            </div>
          )}

          {/* Turnable Physical Object Plate */}
          {artifact.rotatable && (
            <div
              onPointerDown={(e) => {
                setDragging(true);
                setDragOriginX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!dragging) return;
                const dx = e.clientX - dragOriginX;
                setRotationDeg((prev) => prev + dx * 0.7);
                setDragOriginX(e.clientX);
              }}
              onPointerUp={() => setDragging(false)}
              onPointerLeave={() => setDragging(false)}
              className="select-none cursor-grab active:cursor-grabbing border border-[#282724] bg-[#0B0B0A] py-7 px-6 flex flex-col items-center justify-center gap-4"
            >
              <div
                style={{ transform: `perspective(600px) rotateY(${rotationDeg}deg)` }}
                className="w-40 h-24 border border-[#B39A70]/50 bg-[#181614] flex items-center justify-center px-4 text-center transition-transform duration-75"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70]">
                  {artifact.accessionNumber.split('/')[0]}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#77736B]">
                <RotateCw className="w-3.5 h-3.5 text-[#B39A70]" />
                <span>Drag sideways to turn ({Math.round(rotationDeg % 360)}°)</span>
                <button
                  type="button"
                  onClick={() => setRotationDeg((d) => d + 45)}
                  className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E7E0D4] border border-[#282724] px-2 py-0.5 hover:border-[#B39A70]"
                >
                  Turn
                </button>
              </div>
            </div>
          )}

          {/* Story Content */}
          <div className="border-t border-b border-[#282724] py-6 space-y-5">
            <p className="font-poetic italic text-2xl sm:text-[1.65rem] leading-[1.5] text-[#F2EFEA] whitespace-pre-line">
              {artifact.narrativeContent}
            </p>

            {/* Crossed-out word revealing truer word */}
            {artifact.crossedWord && (
              <div className="pt-2 text-base">
                <CrossedTruthWord
                  crossed={artifact.crossedWord.crossed}
                  truer={artifact.crossedWord.truer}
                  contextAfter={artifact.crossedWord.contextAfter}
                />
              </div>
            )}

            {/* Redacted black bar that lifts as you read */}
            {artifact.redactedLine && (
              <div className="pt-2 border-t border-[#282724]/60">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B] mb-2">
                  Covered Line · Tap to lift
                </p>
                <p className="text-base leading-relaxed">
                  <RedactedBar hiddenText={artifact.redactedLine} />
                </p>
              </div>
            )}
          </div>

          {/* Small Detail Notes */}
          {artifact.fragments && artifact.fragments.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {artifact.fragments.map((frag) => (
                <div key={frag.id} className="border border-[#282724] bg-[#0E0E0E] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70]">
                    {frag.label}
                  </p>
                  <p className="mt-2 text-xs text-[#E7E0D4]/85 leading-relaxed">{frag.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Sound Cue */}
          {artifact.audioCueDescription && (
            <div className="border border-[#282724] bg-[#0D0C0B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70]">
                  Room Sound
                </p>
                <p className="text-xs text-[#E7E0D4]/80 mt-1">{artifact.audioCueDescription}</p>
              </div>
              <button
                type="button"
                onClick={handlePlayArtifactSound}
                className="inline-flex items-center gap-2 border border-[#B39A70]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2EFEA] hover:border-[#B39A70] whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#B39A70]" />
                <span>{audioPlayed ? 'Listen Again' : 'Listen'}</span>
              </button>
            </div>
          )}

          {/* Margin / Back-side Note */}
          {artifact.hiddenNote && (
            <div>
              {!revealNote ? (
                <button
                  type="button"
                  onClick={() => {
                    setRevealNote(true);
                    updateArtifactState(artifact.id, 'completed');
                    museumAudio.playSfx('letter');
                  }}
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#B39A70] hover:text-[#F2EFEA] transition-colors"
                >
                  Look on the back →
                </button>
              ) : (
                <div className="border border-[#B39A70]/35 bg-[#090909] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] mb-1">
                    Written on the Back
                  </p>
                  <p className="font-poetic italic text-xl text-[#E7E0D4]">{artifact.hiddenNote}</p>
                </div>
              )}
            </div>
          )}

          {/* Private Blank Page / Memory Note */}
          {(artifact.interactivePrompt || exhibition.allowUnsentMessage || exhibition.allowMemoryAssociation) &&
            (artifact.id === 'art-02-4' || exhibition.allowMemoryAssociation) && (
              <form onSubmit={handleSavePrivateMessage} className="border border-[#282724] bg-[#0B0B0B] p-5 space-y-3">
                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70]">
                    {exhibition.allowUnsentMessage
                      ? 'The Blank Page · Stays Private'
                      : 'Add Your Own Memory'}
                  </span>
                  <span className="block text-xs text-[#77736B] mt-1">
                    Only you can ever read this inside “Things I Left Behind.”
                  </span>
                  <textarea
                    rows={3}
                    value={privateInput}
                    onChange={(e) => {
                      setPrivateInput(e.target.value);
                      setSavedNotice(false);
                    }}
                    placeholder={
                      exhibition.allowUnsentMessage
                        ? 'Write what you never got to say...'
                        : 'Write a small memory this object brings back...'
                    }
                    className="mt-3 w-full border border-[#282724] bg-[#141414] p-3 text-sm text-[#F2EFEA] placeholder:text-[#77736B] focus:border-[#B39A70] focus:outline-none"
                  />
                </label>
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={!privateInput.trim()}
                    className="border border-[#B39A70]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2EFEA] hover:border-[#B39A70] disabled:opacity-40"
                  >
                    Keep Privately
                  </button>
                  {savedNotice && (
                    <span className="text-xs text-[#B39A70] inline-flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> Saved privately
                    </span>
                  )}
                </div>
              </form>
            )}

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={handleSavePassage}
              className="inline-flex items-center gap-2 border border-[#282724] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#E7E0D4] hover:border-[#B39A70]"
            >
              {fragmentSaved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#B39A70]" />
                  <span>Line Saved</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-3.5 h-3.5 text-[#B39A70]" />
                  <span>Save This Line</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                updateArtifactState(artifact.id, 'completed');
                onClose();
              }}
              className="border border-[#B39A70]/60 bg-[#090909] px-6 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F2EFEA] hover:border-[#B39A70]"
            >
              Back to Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

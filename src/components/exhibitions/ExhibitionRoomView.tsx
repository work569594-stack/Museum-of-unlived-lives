import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, Check, Eye, Lock, MessageSquareOff, Sparkles } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';
import { ExhibitionBackdropPlate } from '../architecture/ExhibitionBackdropPlate';
import { ArtifactInspectorModal } from '../artifacts/ArtifactInspectorModal';
import { BlurLetterReveal, StillnessFadeWrapper, StyledRoomTitle } from '../typography/TypographicEffects';
import { museumAudio } from '../../lib/audio/audioEngine';
import type { Artifact } from '../../types/museum';

export function ExhibitionRoomView() {
  const exhibitions = useMuseumStore((s) => s.exhibitions);
  const activeSlug = useMuseumStore((s) => s.activeExhibitionSlug);
  const setStage = useMuseumStore((s) => s.setStage);
  const progress = useMuseumStore((s) => s.progress);
  const updateArtifactState = useMuseumStore((s) => s.updateArtifactState);
  const makeExhibitionChoice = useMuseumStore((s) => s.makeExhibitionChoice);
  const recordTimeSpent = useMuseumStore((s) => s.recordTimeSpent);
  const unlockSecretStamp = useMuseumStore((s) => s.unlockSecretStamp);
  const addJournalEntry = useMuseumStore((s) => s.addJournalEntry);
  const selectPassageForReceipt = useMuseumStore((s) => s.selectPassageForReceipt);

  const exhibition = exhibitions.find((e) => e.slug === activeSlug) || exhibitions[0];
  const coreVisitedCount = progress.visitedExhibitions.filter((id) => id !== 'exh-11').length;
  const secretRoomUnlocked = coreVisitedCount >= 5;
  const visibleExhibitions = exhibitions.filter((e) => !e.isSecretRoom || secretRoomUnlocked);

  const currentIndex = visibleExhibitions.findIndex((e) => e.id === exhibition.id);
  const prevExhibition = currentIndex > 0 ? visibleExhibitions[currentIndex - 1] : null;
  const nextExhibition =
    currentIndex >= 0 && currentIndex < visibleExhibitions.length - 1
      ? visibleExhibitions[currentIndex + 1]
      : null;

  const [activeArtifact, setActiveArtifact] = useState<Artifact | null>(null);
  const [revealedCount, setRevealedCount] = useState(1);
  const [showAllLines, setShowAllLines] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const [passageSaved, setPassageSaved] = useState(false);
  const [justUnlockedSecret, setJustUnlockedSecret] = useState(false);
  const [clockTaps, setClockTaps] = useState(0);

  // Reset per-room state when changing rooms
  useEffect(() => {
    setRevealedCount(1);
    setShowAllLines(false);
    setReflectionSaved(false);
    setPassageSaved(false);
    setJustUnlockedSecret(false);
    setClockTaps(0);
  }, [exhibition.id]);

  // Track real seconds spent inside this room
  useEffect(() => {
    const startMs = Date.now();
    return () => {
      const elapsedSec = Math.round((Date.now() - startMs) / 1000);
      if (elapsedSec > 0) {
        recordTimeSpent(exhibition.id, elapsedSec);
      }
    };
  }, [exhibition.id, recordTimeSpent]);

  const secret = exhibition.secretArtifact;
  const secretUnlocked = Boolean(secret && progress.secretStamps.includes(secret.id));

  // Patience-based secret reveal (wait 20 seconds quietly in Rooms 01, 06, 08, 10)
  useEffect(() => {
    if (!secret || secret.triggerType !== 'wait_20s' || secretUnlocked) return;
    const timer = window.setTimeout(() => {
      unlockSecretStamp(secret.id);
      museumAudio.playSfx('secret');
      setJustUnlockedSecret(true);
    }, 20000);
    return () => window.clearTimeout(timer);
  }, [secret, secretUnlocked, unlockSecretStamp]);

  const discoveredInRoom = exhibition.artifacts.filter((art) => {
    const st = progress.artifactStates[art.id];
    return st && st !== 'undiscovered';
  }).length;
  const roomObjectsComplete =
    exhibition.artifacts.length > 0 && discoveredInRoom >= exhibition.artifacts.length;

  const selectedChoiceId = progress.exhibitionChoices[exhibition.id];
  const selectedChoice = exhibition.choices.find((c) => c.id === selectedChoiceId);
  const tint = exhibition.environmentConfig.lightTintHex || exhibition.environmentConfig.accentHex;

  const handleOpenArtifact = (artifact: Artifact) => {
    updateArtifactState(artifact.id, 'discovered');
    setActiveArtifact(artifact);
  };

  const handleTriggerInteractiveSecret = () => {
    if (!secret || secretUnlocked) return;
    if (secret.triggerType === 'click_clock' && clockTaps < 2) {
      museumAudio.playSfx('artifact', 220 + clockTaps * 40);
      setClockTaps((c) => c + 1);
      return;
    }
    unlockSecretStamp(secret.id);
    museumAudio.playSfx('secret');
    setJustUnlockedSecret(true);
  };

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionText.trim()) return;
    await addJournalEntry({
      entryType: exhibition.allowUnsentMessage ? 'unsent_letter' : 'reflection',
      exhibitionId: exhibition.id,
      exhibitionTitle: exhibition.title,
      title: `Room ${exhibition.roomNumber} · ${exhibition.title}`,
      content: reflectionText.trim(),
    });
    setReflectionSaved(true);
    setReflectionText('');
  };

  const handleSaveClosingToReceipt = async () => {
    selectPassageForReceipt(exhibition.closingLine);
    await addJournalEntry({
      entryType: 'fragment',
      exhibitionId: exhibition.id,
      exhibitionTitle: exhibition.title,
      title: `Saved Line · ${exhibition.title}`,
      content: exhibition.closingLine,
    });
    setPassageSaved(true);
  };

  const visibleNarrative = showAllLines
    ? exhibition.narrative
    : exhibition.narrative.slice(0, revealedCount);

  return (
    <main className="relative min-h-screen bg-[#090909] text-[#E7E0D4] pb-28 overflow-x-hidden">
      {/* Room-specific light wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-35 transition-colors duration-1000"
        style={{
          background: `radial-gradient(circle at 75% 18%, ${tint}24 0%, transparent 55%)`,
        }}
      />

      {/* Giant faint stone room numeral in background */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed -right-6 top-12 z-0 font-display text-[22vw] leading-none font-light text-[#E7E0D4]/[0.035]"
      >
        {exhibition.roomNumber}
      </div>

      {/* Architectural Backdrop + Interactive Hotspot for lamp/window/clock/instrument */}
      <div className="relative z-10">
        <ExhibitionBackdropPlate exhibition={exhibition} />

        {secret && secret.triggerType !== 'wait_20s' && !secretUnlocked && (
          <button
            type="button"
            data-museum-interactive="true"
            onClick={handleTriggerInteractiveSecret}
            className="absolute bottom-24 right-6 sm:right-12 z-20 border border-[#B39A70]/45 bg-[#090909]/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E7E0D4]/90 hover:border-[#B39A70] hover:text-[#B39A70] transition-colors"
          >
            {secret.triggerType === 'click_clock' && clockTaps > 0
              ? `${secret.unlockLabel} (${clockTaps}/3)`
              : secret.unlockLabel}
          </button>
        )}

        <div className="mx-auto max-w-5xl px-6 -mt-20 relative z-20">
          <button
            type="button"
            onClick={() => setStage('lobby')}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#E7E0D4]/80 hover:text-[#B39A70] transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Lobby</span>
          </button>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#77736B]">
            <span className="text-[#B39A70]">Room {exhibition.roomNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{exhibition.environmentConfig.roomLabel}</span>
            <span aria-hidden="true">·</span>
            <span
              className={roomObjectsComplete ? 'text-[#E7E0D4]' : 'text-[#77736B]'}
            >
              {discoveredInRoom} of {exhibition.artifacts.length} objects seen
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-light text-[#F2EFEA] mt-3 leading-[1.06]">
            <StyledRoomTitle title={exhibition.title} styledParts={exhibition.styledTitle} />
          </h1>

          {/* Ghost type subtitle that fills with warm ivory as you examine objects */}
          <p
            className={`font-display text-2xl sm:text-3xl mt-3 transition-all duration-1000 ${
              roomObjectsComplete || secretUnlocked ? 'ghost-type-filled' : 'ghost-type'
            }`}
          >
            {exhibition.subtitle}
          </p>
        </div>
      </div>

      {/* Main Story & Objects Canvas wrapped in StillnessFadeWrapper */}
      <StillnessFadeWrapper>
        <div className="relative z-10 mx-auto max-w-5xl px-6 mt-14 space-y-16">
          {/* Room Intro & Step-by-Step Short Story */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#282724] pt-10">
            <div className="lg:col-span-4 space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
                Inside This Room
              </p>
              <p className="text-sm text-[#E7E0D4]/80 leading-relaxed">{exhibition.premise}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B] pt-1">
                Light: {exhibition.environmentConfig.lightDirection}
              </p>
              {secret && !secretUnlocked && (
                <p className="font-poetic italic text-base text-[#77736B] pt-3 border-t border-[#282724]/60">
                  {secret.triggerHint}
                </p>
              )}
            </div>

            <div className="lg:col-span-8 space-y-7">
              <p className="font-poetic italic text-2xl sm:text-3xl leading-[1.45] text-[#F2EFEA] whitespace-pre-line">
                <BlurLetterReveal text={exhibition.openingPassage} />
              </p>

              <div className="space-y-6">
                {visibleNarrative.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-base sm:text-lg leading-[1.85] text-[#E7E0D4]/85 whitespace-pre-line max-w-prose transition-opacity duration-700"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {!showAllLines && revealedCount < exhibition.narrative.length && (
                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <button
                    type="button"
                    onClick={() => setRevealedCount((c) => Math.min(exhibition.narrative.length, c + 1))}
                    className="border border-[#B39A70]/60 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2EFEA] hover:border-[#B39A70] transition-colors"
                  >
                    Next line ({revealedCount}/{exhibition.narrative.length}) →
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllLines(true)}
                    className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B] hover:text-[#E7E0D4]"
                  >
                    Read all
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Revealed Secret Gold Stamp Plaque */}
          {secret && secretUnlocked && (
            <section className="border border-[#B39A70]/70 bg-[#14120D] p-7 sm:p-9 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#B39A70] inline-flex items-center gap-2">
                  <Award className="w-3.5 h-3.5" />
                  <span>{secret.accessionNumber} · Gold Stamp Found</span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E7E0D4]">
                  {secret.stampTitle}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#F2EFEA]">{secret.title}</h2>
              <p className="font-poetic italic text-xl text-[#E7E0D4]/90 whitespace-pre-line leading-relaxed">
                {secret.narrativeContent}
              </p>
              {justUnlockedSecret && (
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] pt-1">
                  Added to your Wall Ledger
                </p>
              )}
            </section>
          )}

          {/* Special Mirror Moment for Room 10 */}
          {exhibition.isLastRoom && (
            <section className="border border-[#282724] bg-[#060606] py-16 px-6 sm:px-12 text-center">
              <div className="mx-auto w-52 sm:w-64 h-80 border border-[#E7E0D4]/40 bg-gradient-to-b from-[#161616] via-[#0B0B0B] to-[#111111] flex flex-col items-center justify-center p-6 shadow-[0_0_80px_rgba(231,224,212,0.06)]">
                <Eye className="w-5 h-5 text-[#E7E0D4]/50 mb-4" />
                <p className="font-poetic italic text-2xl text-[#F2EFEA]">
                  You are standing in front of plain dark glass.
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#77736B] mt-4">
                  Sound fades to silence
                </p>
              </div>
              <div className="mt-10 max-w-lg mx-auto space-y-3">
                <p className="font-display text-2xl sm:text-3xl text-[#F2EFEA]">
                  All these lives were only stories. This one is still happening.
                </p>
                <p className="text-sm text-[#E7E0D4]/75">
                  You can’t walk every road. But you are standing on one.
                </p>
              </div>
            </section>
          )}

          {/* Objects in This Room */}
          <section className="border-t border-[#282724] pt-12">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-8">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
                  Objects on the Table
                </p>
                <h2 className="font-display text-3xl text-[#F2EFEA] mt-1">
                  Things Left in This Room
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                Touch any object to look closer
              </span>
            </div>

            <div className="divide-y divide-[#282724] border-t border-b border-[#282724]">
              {exhibition.artifacts.map((art) => {
                const st = progress.artifactStates[art.id] || 'undiscovered';
                const isExamined = st === 'examined' || st === 'completed';

                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => handleOpenArtifact(art)}
                    className="group w-full text-left py-6 px-2 sm:px-4 hover:bg-[#12110F] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
                        <span className="text-[#B39A70]">{art.accessionNumber}</span>
                        {art.connectedFromExhibitionId && (
                          <span className="text-[#E7E0D4]/70">· Connected</span>
                        )}
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl text-[#F2EFEA] group-hover:text-[#B39A70] transition-colors">
                        {art.title}
                      </h3>
                      <p className="text-sm text-[#E7E0D4]/75 max-w-2xl">{art.description}</p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 font-mono text-[10px] uppercase tracking-[0.18em]">
                      <span className={isExamined ? 'text-[#B39A70]' : 'text-[#77736B]'}>
                        {st === 'completed'
                          ? 'Examined'
                          : isExamined
                            ? 'Opened'
                            : st === 'discovered'
                              ? 'Seen'
                              : 'Unopened'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B39A70] transition-transform group-hover:translate-x-1" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Small Choice */}
          <section className="border-t border-[#282724] pt-12">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
              A Small Choice
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#F2EFEA] mt-2">
              {exhibition.choicePrompt}
            </h2>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {exhibition.choices.map((choice) => {
                const active = selectedChoiceId === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => makeExhibitionChoice(exhibition.id, choice.id)}
                    className={`text-left border p-5 transition-colors ${
                      active
                        ? 'border-[#B39A70] bg-[#191713]'
                        : 'border-[#282724] bg-[#11100F] hover:border-[#77736B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-sm text-[#F2EFEA] leading-relaxed">{choice.label}</span>
                      {active && <Check className="w-4 h-4 text-[#B39A70] shrink-0 mt-0.5" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedChoice && (
              <div className="mt-6 border-l-2 border-[#B39A70] bg-[#12110E] px-6 py-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
                  {selectedChoice.outcomeTitle}
                </p>
                <p className="font-poetic italic text-2xl text-[#F2EFEA] mt-2 leading-relaxed">
                  {selectedChoice.outcomeText}
                </p>
              </div>
            )}
          </section>

          {/* Private Reflection */}
          <section className="border-t border-[#282724] pt-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
                  {exhibition.allowUnsentMessage ? (
                    <MessageSquareOff className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                  <span>Stays Private</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl text-[#F2EFEA] mt-2">
                  {exhibition.reflectionPrompt}
                </h2>
                <p className="mt-3 text-xs text-[#77736B] leading-relaxed">
                  What you write here stays strictly yours inside “Things I Left Behind.” Nobody else can see it.
                </p>
              </div>

              <form onSubmit={handleSaveReflection} className="lg:col-span-7 space-y-4">
                <textarea
                  rows={4}
                  value={reflectionText}
                  onChange={(e) => {
                    setReflectionText(e.target.value);
                    setReflectionSaved(false);
                  }}
                  placeholder={
                    exhibition.allowUnsentMessage
                      ? 'Write the note you never sent...'
                      : 'Leave a small private thought...'
                  }
                  className="w-full border border-[#282724] bg-[#141414] p-4 text-sm text-[#F2EFEA] placeholder:text-[#77736B] focus:border-[#B39A70] focus:outline-none"
                />
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={!reflectionText.trim()}
                    className="border border-[#B39A70]/60 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2EFEA] hover:border-[#B39A70] disabled:opacity-40"
                  >
                    Save Privately
                  </button>
                  {reflectionSaved && (
                    <span className="text-xs text-[#B39A70] inline-flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> Saved to your private shelf
                    </span>
                  )}
                </div>
              </form>
            </div>
          </section>

          {/* Closing Line */}
          <section className="border-t border-b border-[#282724] py-14 text-center space-y-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#77736B]">
              Before You Leave
            </p>
            <blockquote className="font-poetic italic text-2xl sm:text-4xl text-[#F2EFEA] whitespace-pre-line leading-[1.38] max-w-2xl mx-auto">
              “{exhibition.closingLine}”
            </blockquote>
            <div>
              <button
                type="button"
                onClick={handleSaveClosingToReceipt}
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#B39A70] hover:text-[#F2EFEA] transition-colors"
              >
                {passageSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Kept on your Visitor Receipt</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Keep these words for your receipt</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* "One More Door" Transition Preview */}
          <section className="space-y-6">
            {nextExhibition ? (
              <button
                type="button"
                onClick={() => setStage('exhibition', nextExhibition.slug)}
                className="group relative w-full text-left border border-[#282724] bg-[#0D0C0B] p-6 sm:p-8 hover:border-[#B39A70]/70 transition-all overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-44 opacity-30 group-hover:opacity-65 transition-opacity duration-700"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${nextExhibition.environmentConfig.lightTintHex}45)`,
                  }}
                />
                <div className="relative z-10 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#B39A70]">
                    One More Door · Room {nextExhibition.roomNumber}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl text-[#F2EFEA] group-hover:italic">
                    {nextExhibition.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#77736B]">{nextExhibition.subtitle}</p>
                </div>

                <div className="relative z-10 flex items-center gap-4 shrink-0">
                  {/* Small doorway slit that opens slightly on hover */}
                  <div
                    aria-hidden="true"
                    className="hidden sm:flex w-10 h-16 border border-[#B39A70]/45 bg-[#090909] items-center justify-end pr-1 overflow-hidden"
                  >
                    <div
                      className="h-full w-2 group-hover:w-4 transition-all duration-500"
                      style={{ backgroundColor: nextExhibition.environmentConfig.lightTintHex }}
                    />
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E7E0D4] group-hover:text-[#B39A70]">
                    Open Door →
                  </span>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStage('mirror')}
                className="group w-full border border-[#B39A70]/70 bg-[#12110E] p-6 sm:p-8 flex items-center justify-between gap-4 hover:border-[#B39A70] transition-colors"
              >
                <div className="text-left">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#B39A70]">
                    End of the Hall
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#F2EFEA] mt-1">
                    Step into The Mirror Room
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#B39A70] transition-transform group-hover:translate-x-1" />
              </button>
            )}

            <div className="flex items-center justify-between pt-2">
              {prevExhibition ? (
                <button
                  type="button"
                  onClick={() => setStage('exhibition', prevExhibition.slug)}
                  className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B] hover:text-[#E7E0D4]"
                >
                  ← Room {prevExhibition.roomNumber}: {prevExhibition.title}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setStage('lobby')}
                className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B] hover:text-[#B39A70]"
              >
                Return to Lobby
              </button>
            </div>
          </section>
        </div>
      </StillnessFadeWrapper>

      {activeArtifact && (
        <ArtifactInspectorModal
          artifact={activeArtifact}
          exhibition={exhibition}
          onClose={() => setActiveArtifact(null)}
        />
      )}
    </main>
  );
}

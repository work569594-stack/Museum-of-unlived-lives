import { lazy, Suspense, useState } from 'react';
import { Award, Compass, List, Shield } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';
import { museumAudio } from '../../lib/audio/audioEngine';
import { StyledRoomTitle } from '../typography/TypographicEffects';
import { RoomSymbolIcon } from '../architecture/RoomSymbolIcon';

const SpatialLobbyCanvas = lazy(() =>
  import('../architecture/SpatialLobbyCanvas').then((m) => ({ default: m.SpatialLobbyCanvas }))
);

export function MuseumLobbyView() {
  const allExhibitions = useMuseumStore((s) => s.exhibitions);
  const navigationMode = useMuseumStore((s) => s.navigationMode);
  const setNavigationMode = useMuseumStore((s) => s.setNavigationMode);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const progress = useMuseumStore((s) => s.progress);
  const setStage = useMuseumStore((s) => s.setStage);

  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);

  const coreVisitedCount = progress.visitedExhibitions.filter((id) => id !== 'exh-11').length;
  const secretRoomUnlocked = coreVisitedCount >= 5;

  // Room 11 only appears quietly after seeing 5 rooms!
  const visibleExhibitions = allExhibitions.filter((e) => !e.isSecretRoom || secretRoomUnlocked);

  // Subtle changing lobby light based on how many rooms have been explored
  const lobbyWarmth = Math.min(0.18, 0.04 + coreVisitedCount * 0.015);

  return (
    <main className="relative min-h-screen bg-[#090909] text-[#E7E0D4] pb-28 overflow-x-hidden">
      {/* Subtle Changing Lobby Light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] transition-all duration-1000"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, rgba(179,154,112,${lobbyWarmth}) 0%, rgba(9,9,9,0) 72%)`,
        }}
      />

      {/* Giant Edge-Cropped Architectural Watermark-Free Background Header */}
      <section className="relative mx-auto max-w-7xl px-6 pt-14 pb-10 border-b border-[#282724]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#B39A70]">
              The Lobby · Walk or Read the Board
            </p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light text-[#F2EFEA] mt-3 leading-[1.04]">
              Ten <em className="italic">Quiet</em> Doors
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#E7E0D4]/75 max-w-lg leading-relaxed">
              Every door holds a life someone could have lived. Open them in any order. Leave whenever you want.
            </p>
          </div>

          {/* The Ledger & Mode Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-6 shrink-0">
            <div className="border border-[#282724] bg-[#141414]/80 px-5 py-3.5 space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#77736B]">
                The Wall Ledger
              </p>
              <p className="font-display text-2xl text-[#F2EFEA] tabular-nums">
                {coreVisitedCount} of 10 lives seen
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B39A70] inline-flex items-center gap-1.5">
                <Award className="w-3 h-3" />
                <span className="tabular-nums">{progress.secretStamps.length} gold stamps</span>
              </p>
            </div>

            <div className="inline-flex border border-[#282724] bg-[#141414] p-1 self-start sm:self-end">
              <button
                type="button"
                onClick={() => setNavigationMode('spatial')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors whitespace-nowrap ${
                  navigationMode === 'spatial'
                    ? 'bg-[#282724] text-[#F2EFEA]'
                    : 'text-[#77736B] hover:text-[#E7E0D4]'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#B39A70]" />
                <span>Walk Mode</span>
              </button>
              <button
                type="button"
                onClick={() => setNavigationMode('directory')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors whitespace-nowrap ${
                  navigationMode === 'directory'
                    ? 'bg-[#282724] text-[#F2EFEA]'
                    : 'text-[#77736B] hover:text-[#E7E0D4]'
                }`}
              >
                <List className="w-3.5 h-3.5 text-[#B39A70]" />
                <span>Directory</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Walk Mode: 3D Navigable Stone Hall */}
      {navigationMode === 'spatial' && (
        <section className="mx-auto max-w-7xl px-6 pt-8">
          <Suspense
            fallback={
              <div className="w-full h-[540px] border border-[#282724] bg-[#0D0C0B] flex items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-[#77736B]">
                Opening the hall...
              </div>
            }
          >
            <SpatialLobbyCanvas
              exhibitions={visibleExhibitions}
              visitedIds={progress.visitedExhibitions}
              reducedMotion={reducedMotion}
              onSelectExhibition={(slug) => setStage('exhibition', slug)}
            />
          </Suspense>
        </section>
      )}

      {/* Secret 11th Door Notification Banner (Only after 5 rooms!) */}
      {secretRoomUnlocked && (
        <section className="mx-auto max-w-7xl px-6 pt-10">
          <button
            type="button"
            onClick={() => setStage('exhibition', 'hallway-between')}
            className="w-full text-left border border-[#B39A70]/60 bg-[#14120E] px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#B39A70] transition-colors"
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#B39A70]">
                Door 11 · A Door That Wasn’t Here Before
              </p>
              <p className="font-display text-2xl sm:text-3xl text-[#F2EFEA] mt-1">
                The <em className="italic">Hallway</em> Between Choices
              </p>
              <p className="text-xs text-[#E7E0D4]/75 mt-1">
                You walked through five rooms, so a hidden door quietly opened in the stone wall.
              </p>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B39A70] shrink-0">
              Step Inside →
            </span>
          </button>
        </section>
      )}

      {/* Giant Museum Directory Board (NO SaaS cards—architectural stone index rows) */}
      <section className="mx-auto max-w-7xl px-6 pt-12">
        <div className="flex items-baseline justify-between pb-4 border-b border-[#282724]">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#77736B]">
            Directory of Unlived Lives
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
            {secretRoomUnlocked ? '11 doors open' : `${Math.max(0, 5 - coreVisitedCount)} more rooms until a hidden door opens`}
          </span>
        </div>

        <div className="divide-y divide-[#282724]">
          {visibleExhibitions.map((exh, idx) => {
            const isVisited = progress.visitedExhibitions.includes(exh.id);
            const isCompleted = progress.completedExhibitions.includes(exh.id);
            const hasStamp = exh.secretArtifact && progress.secretStamps.includes(exh.secretArtifact.id);
            const isHovered = hoveredRoomId === exh.id;

            const statusLabel = isCompleted ? 'Complete' : isVisited ? 'Visited' : 'Unopened';

            return (
              <button
                key={exh.id}
                type="button"
                onClick={() => setStage('exhibition', exh.slug)}
                onMouseEnter={() => {
                  setHoveredRoomId(exh.id);
                  museumAudio.playSfx('hover', 220 + idx * 24);
                }}
                onMouseLeave={() => setHoveredRoomId(null)}
                className={`group relative w-full text-left py-7 sm:py-9 px-3 sm:px-6 transition-all duration-500 flex flex-col lg:flex-row lg:items-center justify-between gap-4 overflow-hidden ${
                  isVisited || isHovered ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                }`}
              >
                {/* Light spilling horizontally across row on hover or when visited */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: isHovered ? 1 : isVisited ? 0.35 : 0,
                    background: `linear-gradient(90deg, ${exh.environmentConfig.lightTintHex}1C 0%, transparent 72%)`,
                  }}
                />

                <div className="relative z-10 flex items-start sm:items-center gap-5 sm:gap-8">
                  <span className="font-mono text-xs sm:text-sm tracking-[0.22em] text-[#77736B] group-hover:text-[#B39A70] tabular-nums pt-2 sm:pt-0">
                    {exh.roomNumber}
                  </span>

                  <div className="pt-1 sm:pt-0">
                    <RoomSymbolIcon symbol={exh.environmentConfig.architecturalSymbol} lit={isVisited || isHovered} />
                  </div>

                  <div>
                    <h3
                      className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] leading-[1.12] text-[#F2EFEA] transition-all duration-300"
                      style={{ fontWeight: isHovered ? 500 : 300 }}
                    >
                      <StyledRoomTitle title={exh.title} styledParts={exh.styledTitle} />
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#E7E0D4]/70">{exh.subtitle}</p>
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between lg:justify-end gap-6 pl-10 sm:pl-16 lg:pl-0">
                  {hasStamp && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] inline-flex items-center gap-1">
                      <Award className="w-3 h-3" />
                      <span>Stamp</span>
                    </span>
                  )}
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.22em] ${
                      isCompleted
                        ? 'text-[#B39A70]'
                        : isVisited
                          ? 'text-[#E7E0D4]'
                          : 'text-[#77736B]'
                    }`}
                  >
                    {statusLabel}
                  </span>
                  <span className="font-mono text-xs text-[#77736B] group-hover:text-[#B39A70] transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiet Side Doors: Alternative Life, Journal, Mirror Room */}
      <section className="mx-auto max-w-7xl px-6 pt-16">
        <div className="border-t border-[#282724] pt-10 grid grid-cols-1 md:grid-cols-3 gap-10">
          <button
            type="button"
            onClick={() => setStage('alternative-life')}
            className="text-left group border-t border-transparent hover:border-[#B39A70]/60 pt-4 transition-colors"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
              Side Wing I
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-[#F2EFEA] mt-2 group-hover:italic">
              A Life That Could Have Been
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#77736B] leading-relaxed">
              Answer a few simple questions to read one fictional story made from your choices.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStage('journal')}
            className="text-left group border-t border-transparent hover:border-[#B39A70]/60 pt-4 transition-colors"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
              Side Wing II
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-[#F2EFEA] mt-2 group-hover:italic">
              Things I Left Behind
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#77736B] leading-relaxed">
              Your private shelf for notes, unsent letters, and saved lines. Never shared.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStage('mirror')}
            className="text-left group border-t border-transparent hover:border-[#B39A70]/60 pt-4 transition-colors"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
              Side Wing III
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-[#F2EFEA] mt-2 group-hover:italic">
              The Mirror Room
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#77736B] leading-relaxed">
              See the real trail of rooms you visited and what held your attention longest.
            </p>
          </button>
        </div>

        <div className="mt-14 border-t border-[#282724]/60 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#77736B]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
            Visit Count: {progress.lobbyVisits || 1} · Progress saved locally
          </span>
          <button
            type="button"
            onClick={() => setStage('admin')}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B] hover:text-[#E7E0D4] transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Curator Office</span>
          </button>
        </div>
      </section>
    </main>
  );
}

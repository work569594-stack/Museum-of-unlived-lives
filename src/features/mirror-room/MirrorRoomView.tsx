import { ArrowLeft, ArrowRight, Award } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';

export function MirrorRoomView() {
  const exhibitions = useMuseumStore((s) => s.exhibitions);
  const progress = useMuseumStore((s) => s.progress);
  const journal = useMuseumStore((s) => s.journal);
  const setStage = useMuseumStore((s) => s.setStage);

  const visitedExhibitions = exhibitions.filter((e) => progress.visitedExhibitions.includes(e.id));
  const discoveredArtifactsCount = Object.values(progress.artifactStates).filter(
    (st) => st !== 'undiscovered'
  ).length;
  const stampsCount = progress.secretStamps.length;

  const totalSeconds = Object.values(progress.exhibitionTimeSpent).reduce((a, b) => a + b, 0);
  const longestRoomEntry = Object.entries(progress.exhibitionTimeSpent).sort((a, b) => b[1] - a[1])[0];
  const longestRoom = longestRoomEntry
    ? exhibitions.find((e) => e.id === longestRoomEntry[0])
    : visitedExhibitions[0];

  let mirrorReflection = '';
  if (visitedExhibitions.length === 0) {
    mirrorReflection =
      'You walked straight to the Mirror Room without opening any side doors. Maybe today you just wanted a quiet place to pause.';
  } else if (longestRoom) {
    mirrorReflection = `You stepped into ${visitedExhibitions.length} ${
      visitedExhibitions.length === 1 ? 'room' : 'rooms'
    } and stayed longest in "${longestRoom.title}." ${
      discoveredArtifactsCount > 0
        ? `Along the way, you picked up ${discoveredArtifactsCount} ${
            discoveredArtifactsCount === 1 ? 'object' : 'objects'
          }.`
        : 'You walked quietly without opening the objects.'
    } ${
      stampsCount > 0
        ? `You also found ${stampsCount} hidden ${stampsCount === 1 ? 'thing' : 'things'} others miss.`
        : 'The rooms only hold stories—the real walk starts back outside.'
    }`;
  }

  return (
    <main className="min-h-screen bg-[#090909] text-[#E7E0D4] pb-28">
      <div className="mx-auto max-w-4xl px-6 pt-12 space-y-14">
        <div>
          <button
            type="button"
            onClick={() => setStage('lobby')}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#77736B] hover:text-[#B39A70] transition-colors mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Lobby</span>
          </button>

          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#B39A70]">
            Side Wing III · Looking Back at Your Walk
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-light text-[#F2EFEA] mt-3">
            The <em className="italic">Mirror</em> Room
          </h1>
        </div>

        <section className="border-l-2 border-[#B39A70] bg-[#11100F] p-8 sm:p-12">
          <p className="font-poetic italic text-2xl sm:text-3xl text-[#F2EFEA] leading-[1.48]">
            “{mirrorReflection}”
          </p>
        </section>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-b border-[#282724] py-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
              Rooms Seen
            </p>
            <p className="font-display text-3xl text-[#F2EFEA] mt-1 tabular-nums">
              {visitedExhibitions.length}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
              Objects Opened
            </p>
            <p className="font-display text-3xl text-[#F2EFEA] mt-1 tabular-nums">
              {discoveredArtifactsCount}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] inline-flex items-center gap-1.5">
              <Award className="w-3 h-3" />
              <span>Gold Stamps</span>
            </p>
            <p className="font-display text-3xl text-[#F2EFEA] mt-1 tabular-nums">
              {stampsCount}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
              Time Spent
            </p>
            <p className="font-display text-3xl text-[#F2EFEA] mt-1 tabular-nums">
              {totalSeconds >= 60 ? `${Math.floor(totalSeconds / 60)}m ${totalSeconds % 60}s` : `${totalSeconds}s`}
            </p>
          </div>
        </section>

        {visitedExhibitions.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl text-[#F2EFEA]">Doors You Opened</h2>
            <div className="divide-y divide-[#282724] border-t border-b border-[#282724]">
              {visitedExhibitions.map((exh) => {
                const choiceId = progress.exhibitionChoices[exh.id];
                const choiceObj = exh.choices.find((c) => c.id === choiceId);
                return (
                  <div key={exh.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70]">
                        Room {exh.roomNumber} · {exh.themeTag}
                      </span>
                      <h3 className="font-display text-2xl text-[#F2EFEA]">{exh.title}</h3>
                      {choiceObj && (
                        <p className="text-xs text-[#E7E0D4]/75 mt-1">
                          Choice: {choiceObj.outcomeTitle}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setStage('exhibition', exh.slug)}
                      className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B] hover:text-[#B39A70] self-start sm:self-center"
                    >
                      Visit Again →
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {journal.length > 0 && (
          <section className="space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
              Private Notes
            </p>
            <p className="text-sm text-[#E7E0D4]/80">
              You have {journal.length} private {journal.length === 1 ? 'note' : 'notes'} saved inside “Things I Left Behind.”
            </p>
          </section>
        )}

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setStage('lobby')}
            className="border border-[#282724] px-5 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#E7E0D4] hover:border-[#B39A70]"
          >
            Walk Some More
          </button>

          <button
            type="button"
            onClick={() => setStage('exit')}
            className="inline-flex items-center gap-3 border border-[#B39A70] bg-[#141414] px-6 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F2EFEA] hover:bg-[#1E1C18]"
          >
            <span>Go to the Exit</span>
            <ArrowRight className="w-4 h-4 text-[#B39A70]" />
          </button>
        </div>
      </div>
    </main>
  );
}

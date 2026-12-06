import { useState } from 'react';
import { ArrowLeft, BookmarkPlus, Check, Loader2, Sparkles } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';
import type { AlternativeLifeInput, AlternativeLifeNarrative } from '../../types/museum';

const QUESTIONS: Array<{ key: keyof AlternativeLifeInput; label: string; placeholder: string }> = [
  {
    key: 'decisionCrossesMind',
    label: 'What choice do you still think about?',
    placeholder: 'e.g., Moving away after school, or staying close to family...',
  },
  {
    key: 'childhoodDream',
    label: 'What did you want to be as a kid?',
    placeholder: 'e.g., Someone who builds boats, runs a bookstore, or plays music...',
  },
  {
    key: 'walkedAwayFrom',
    label: 'What chance did you walk away from?',
    placeholder: 'e.g., A year in another country, or starting something small on your own...',
  },
  {
    key: 'placeAlwaysWanted',
    label: 'Where have you always wanted to live?',
    placeholder: 'e.g., Near the ocean, a quiet mountain town, or a busy rainy city...',
  },
  {
    key: 'pursueWithoutJudgment',
    label: 'What would you try if nobody was watching?',
    placeholder: 'e.g., Painting badly for fun, baking bread every morning, writing short stories...',
  },
];

export function AlternativeLifeView() {
  const setStage = useMuseumStore((s) => s.setStage);
  const generateAlternativeLifeNarrative = useMuseumStore((s) => s.generateAlternativeLifeNarrative);
  const alternativeLives = useMuseumStore((s) => s.alternativeLives);
  const addJournalEntry = useMuseumStore((s) => s.addJournalEntry);
  const selectPassageForReceipt = useMuseumStore((s) => s.selectPassageForReceipt);

  const [form, setForm] = useState<AlternativeLifeInput>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeNarrative, setActiveNarrative] = useState<AlternativeLifeNarrative | null>(
    alternativeLives[0] || null
  );
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await generateAlternativeLifeNarrative(form);
      setActiveNarrative(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not write that story right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToJournal = async (n: AlternativeLifeNarrative) => {
    const fullText = [
      n.timelineLabel,
      `Where You Live: ${n.place}`,
      `What You Do: ${n.pursuit}`,
      `Who Is Around: ${n.connection}`,
      `What Surprises You: ${n.unexpectedEvent}`,
      `What Is Hard: ${n.difficultConsequence}`,
      `One Ordinary Afternoon: ${n.ordinaryMoment}`,
      `What That Life Missed: ${n.whatWasLost}`,
      n.closingPassage,
    ].join('\n\n');

    await addJournalEntry({
      entryType: 'alternative_life',
      title: n.title,
      content: fullText,
    });
    selectPassageForReceipt(n.closingPassage);
    setSavedId(n.id);
  };

  return (
    <main className="min-h-screen bg-[#090909] text-[#E7E0D4] pb-28">
      <div className="mx-auto max-w-5xl px-6 pt-12">
        <button
          type="button"
          onClick={() => setStage('lobby')}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#77736B] hover:text-[#B39A70] transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Lobby</span>
        </button>

        <div className="border-b border-[#282724] pb-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#B39A70]">
            Side Wing I · A Story, Not a Prediction
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-light text-[#F2EFEA] mt-3">
            A Life That <em className="italic">Could</em> Have Been
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#E7E0D4]/75 max-w-2xl leading-relaxed">
            Answer whichever questions you want. Skip any you don’t. The museum writes a made-up story from your answers—not a guess about your real future.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10">
          <form onSubmit={handleSubmit} className="lg:col-span-5 space-y-6">
            {QUESTIONS.map((q, idx) => (
              <label key={q.key} className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
                  0{idx + 1}. Optional
                </span>
                <span className="block font-display text-xl text-[#F2EFEA] mt-1 mb-2">
                  {q.label}
                </span>
                <textarea
                  rows={2}
                  maxLength={480}
                  value={form[q.key] || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, [q.key]: e.target.value }))}
                  placeholder={q.placeholder}
                  className="w-full border border-[#282724] bg-[#141414] p-3 text-sm text-[#F2EFEA] placeholder:text-[#77736B]/70 focus:border-[#B39A70] focus:outline-none"
                />
              </label>
            ))}

            {error && (
              <p role="alert" className="text-xs text-[#E7E0D4] border border-[#B39A70]/50 bg-[#1A1510] p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-3 border border-[#B39A70] bg-[#141414] px-6 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-[#F2EFEA] hover:bg-[#1E1C18] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#B39A70]" />
                  <span>Writing Your Story...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#B39A70]" />
                  <span>Write This Other Life</span>
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-7">
            {activeNarrative ? (
              <article className="border border-[#282724] bg-[#141414] p-7 sm:p-10 space-y-7">
                <div className="border-b border-[#282724] pb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70]">
                    <span>{activeNarrative.timelineLabel}</span>
                    <span className="text-[#77736B]">A Story, Not a Prediction</span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-light text-[#F2EFEA] mt-3">
                    {activeNarrative.title}
                  </h2>
                </div>

                <div className="space-y-6 text-sm sm:text-base leading-[1.8] text-[#E7E0D4]/85">
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] mb-1">
                      01. Where You Live
                    </h3>
                    <p>{activeNarrative.place}</p>
                  </div>
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] mb-1">
                      02. What You Do
                    </h3>
                    <p>{activeNarrative.pursuit}</p>
                  </div>
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] mb-1">
                      03. Someone You Meet
                    </h3>
                    <p>{activeNarrative.connection}</p>
                  </div>
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] mb-1">
                      04. A Small Surprise
                    </h3>
                    <p>{activeNarrative.unexpectedEvent}</p>
                  </div>
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] mb-1">
                      05. What Still Feels Hard
                    </h3>
                    <p>{activeNarrative.difficultConsequence}</p>
                  </div>
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] mb-1">
                      06. One Ordinary Afternoon
                    </h3>
                    <p>{activeNarrative.ordinaryMoment}</p>
                  </div>
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70] mb-1">
                      07. What That Life Would Miss
                    </h3>
                    <p>{activeNarrative.whatWasLost}</p>
                  </div>
                </div>

                <blockquote className="border-t border-b border-[#282724] py-6 font-poetic italic text-2xl sm:text-3xl text-[#F2EFEA] leading-relaxed">
                  “{activeNarrative.closingPassage}”
                </blockquote>

                <div>
                  <button
                    type="button"
                    onClick={() => handleSaveToJournal(activeNarrative)}
                    className="inline-flex items-center gap-2 border border-[#B39A70]/60 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2EFEA] hover:border-[#B39A70]"
                  >
                    {savedId === activeNarrative.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#B39A70]" />
                        <span>Saved to Journal</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5 text-[#B39A70]" />
                        <span>Save to Things I Left Behind</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            ) : (
              <div className="border border-[#282724] bg-[#11100F] p-10 text-center space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
                  Waiting for Your Answers
                </p>
                <h2 className="font-display text-3xl text-[#F2EFEA]">
                  Your story will appear here.
                </h2>
                <p className="text-sm text-[#77736B] max-w-md mx-auto leading-relaxed">
                  Even if you leave all five boxes empty, the museum can still write one gentle story for you to read.
                </p>
              </div>
            )}

            {alternativeLives.length > 1 && (
              <div className="mt-8 border-t border-[#282724] pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B] mb-3">
                  Earlier Stories ({alternativeLives.length})
                </p>
                <div className="space-y-2">
                  {alternativeLives.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveNarrative(item)}
                      className={`w-full text-left border px-4 py-3 transition-colors ${
                        activeNarrative?.id === item.id
                          ? 'border-[#B39A70] bg-[#161410]'
                          : 'border-[#282724] bg-[#0D0D0D] hover:border-[#77736B]'
                      }`}
                    >
                      <span className="font-display text-lg text-[#F2EFEA] block">{item.title}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                        {item.timelineLabel}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

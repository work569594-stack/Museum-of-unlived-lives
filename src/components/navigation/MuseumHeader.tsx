import { useMuseumStore } from '../../stores/useMuseumStore';

export function MuseumHeader() {
  const stage = useMuseumStore((s) => s.stage);
  const setStage = useMuseumStore((s) => s.setStage);

  if (stage === 'threshold') return null;

  const isExit = stage === 'exit';

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-700 ${
        isExit
          ? 'bg-[#F2EFEA]/90 text-[#141414] border-b border-[#282724]/15'
          : 'bg-[#090909]/85 text-[#E7E0D4] border-b border-[#282724]/45'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-3.5">
        <button
          type="button"
          onClick={() => setStage('lobby')}
          className="font-display text-base sm:text-lg tracking-wide whitespace-nowrap shrink-0 hover:text-[#B39A70] transition-colors"
        >
          The Museum of Unlived Lives
        </button>

        <nav aria-label="Museum Places" className="hidden md:flex items-center gap-7 font-mono text-[10px] tracking-[0.2em] uppercase">
          <button
            type="button"
            onClick={() => setStage('lobby')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              stage === 'lobby' || stage === 'exhibition'
                ? 'text-[#B39A70]'
                : isExit
                  ? 'text-[#141414]/65 hover:text-[#141414]'
                  : 'text-[#77736B] hover:text-[#E7E0D4]'
            }`}
          >
            Hall
          </button>
          <button
            type="button"
            onClick={() => setStage('alternative-life')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              stage === 'alternative-life'
                ? 'text-[#B39A70]'
                : isExit
                  ? 'text-[#141414]/65 hover:text-[#141414]'
                  : 'text-[#77736B] hover:text-[#E7E0D4]'
            }`}
          >
            Another Life
          </button>
          <button
            type="button"
            onClick={() => setStage('journal')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              stage === 'journal'
                ? 'text-[#B39A70]'
                : isExit
                  ? 'text-[#141414]/65 hover:text-[#141414]'
                  : 'text-[#77736B] hover:text-[#E7E0D4]'
            }`}
          >
            Left Behind
          </button>
          <button
            type="button"
            onClick={() => setStage('mirror')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              stage === 'mirror'
                ? 'text-[#B39A70]'
                : isExit
                  ? 'text-[#141414]/65 hover:text-[#141414]'
                  : 'text-[#77736B] hover:text-[#E7E0D4]'
            }`}
          >
            Mirror
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setStage(isExit ? 'lobby' : 'exit')}
            className={`whitespace-nowrap shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors py-1.5 px-3 border ${
              isExit
                ? 'border-[#141414]/30 text-[#141414] hover:border-[#141414]'
                : 'border-[#282724] text-[#E7E0D4]/85 hover:border-[#B39A70] hover:text-[#B39A70]'
            }`}
          >
            {isExit ? 'Step Back In' : 'Exit'}
          </button>
        </div>
      </div>

      {/* Mobile Whisper Bar */}
      <nav
        aria-label="Mobile Museum Navigation"
        className={`flex md:hidden items-center justify-around border-t px-3 py-2 text-[10px] font-mono uppercase tracking-[0.16em] ${
          isExit ? 'border-[#282724]/10 text-[#141414]/80' : 'border-[#282724]/50 text-[#77736B]'
        }`}
      >
        <button type="button" onClick={() => setStage('lobby')} className={stage === 'lobby' ? 'text-[#B39A70]' : ''}>
          Hall
        </button>
        <button
          type="button"
          onClick={() => setStage('alternative-life')}
          className={stage === 'alternative-life' ? 'text-[#B39A70]' : ''}
        >
          Another Life
        </button>
        <button type="button" onClick={() => setStage('journal')} className={stage === 'journal' ? 'text-[#B39A70]' : ''}>
          Left Behind
        </button>
        <button type="button" onClick={() => setStage('mirror')} className={stage === 'mirror' ? 'text-[#B39A70]' : ''}>
          Mirror
        </button>
      </nav>
    </header>
  );
}

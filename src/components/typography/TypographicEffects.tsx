import { useEffect, useState, type ReactNode } from 'react';
import type { TitlePart } from '../../types/museum';
import { useMuseumStore } from '../../stores/useMuseumStore';

export function StyledRoomTitle({
  title,
  styledParts,
  className = '',
}: {
  title: string;
  styledParts?: TitlePart[];
  className?: string;
}) {
  if (!styledParts || styledParts.length === 0) {
    return <span className={className}>{title}</span>;
  }
  return (
    <span className={className}>
      {styledParts.map((part, i) =>
        part.italic ? (
          <em key={i} className="italic font-light text-[#F2EFEA]">
            {part.text}
          </em>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </span>
  );
}

export function BlurLetterReveal({
  text,
  delayMs = 0,
  className = '',
}: {
  text: string;
  delayMs?: number;
  className?: string;
}) {
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const [revealedCount, setRevealedCount] = useState(reducedMotion ? text.length : 0);

  useEffect(() => {
    if (reducedMotion) {
      setRevealedCount(text.length);
      return;
    }
    setRevealedCount(0);
    let intervalId = 0;
    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setRevealedCount((prev) => {
          if (prev >= text.length) {
            window.clearInterval(intervalId);
            return prev;
          }
          return prev + 1;
        });
      }, 24);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [text, delayMs, reducedMotion]);

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className} aria-label={text}>
      {text.split('').map((ch, idx) => {
        const visible = idx < revealedCount;
        return (
          <span
            key={idx}
            aria-hidden="true"
            className="inline-block transition-all duration-500"
            style={{
              opacity: visible ? 1 : 0,
              filter: visible ? 'blur(0px)' : 'blur(6px)',
              transform: visible ? 'translateY(0)' : 'translateY(2px)',
              whiteSpace: ch === ' ' ? 'pre' : undefined,
            }}
          >
            {ch === '\n' ? <br /> : ch}
          </span>
        );
      })}
    </span>
  );
}

export function RedactedBar({ hiddenText }: { hiddenText: string }) {
  const [lifted, setLifted] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setLifted((v) => !v)}
      aria-expanded={lifted}
      className="group relative inline-block text-left align-baseline transition-colors focus-visible:outline-1 focus-visible:outline-[#B39A70]"
    >
      <span
        className={`relative z-10 px-1.5 py-0.5 transition-all duration-700 ${
          lifted
            ? 'bg-transparent text-[#E7E0D4] border-b border-[#B39A70]/50'
            : 'bg-[#090909] text-transparent select-none border border-[#282724]'
        }`}
      >
        {hiddenText}
      </span>
      {!lifted && (
        <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#B39A70] group-hover:text-[#F2EFEA]">
          [Reveal line]
        </span>
      )}
    </button>
  );
}

export function CrossedTruthWord({
  crossed,
  truer,
  contextAfter,
}: {
  crossed: string;
  truer: string;
  contextAfter: string;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setRevealed(true)}
      className="text-left inline-flex flex-wrap items-baseline gap-2 group"
    >
      <span className="line-through decoration-[#77736B] text-[#77736B]">{crossed}</span>
      <span
        className={`font-poetic italic transition-all duration-700 ${
          revealed ? 'text-[#B39A70] opacity-100' : 'text-[#E7E0D4]/60 group-hover:text-[#B39A70]'
        }`}
      >
        {truer}
      </span>
      <span className="text-[#E7E0D4]/80">{contextAfter}</span>
    </button>
  );
}

export function StillnessFadeWrapper({ children }: { children: ReactNode }) {
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setIdle(false);
      return;
    }
    let timer = window.setTimeout(() => setIdle(true), 14000);
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), 14000);
    };

    window.addEventListener('pointermove', wake, { passive: true });
    window.addEventListener('keydown', wake);
    window.addEventListener('scroll', wake, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('keydown', wake);
      window.removeEventListener('scroll', wake);
    };
  }, [reducedMotion]);

  return (
    <div
      className="transition-opacity duration-1000"
      style={{ opacity: idle ? 0.55 : 1 }}
    >
      {children}
    </div>
  );
}

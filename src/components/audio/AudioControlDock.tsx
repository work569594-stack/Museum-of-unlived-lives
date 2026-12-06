import { useEffect, useState } from 'react';
import { Volume2, VolumeX, SlidersHorizontal, X } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';

export function AudioControlDock() {
  const audio = useMuseumStore((s) => s.audio);
  const updateAudio = useMuseumStore((s) => s.updateAudio);
  const enableAudioFromGesture = useMuseumStore((s) => s.enableAudioFromGesture);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const setReducedMotion = useMuseumStore((s) => s.setReducedMotion);
  const stage = useMuseumStore((s) => s.stage);

  const [open, setOpen] = useState(false);

  // Keyboard shortcut 'M' to toggle mute when not typing inside inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key.toLowerCase() === 'm') {
        if (!audio.enabled) {
          enableAudioFromGesture();
        } else {
          updateAudio({ muted: !audio.muted });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [audio.enabled, audio.muted, enableAudioFromGesture, updateAudio]);

  if (stage === 'threshold') return null;

  const soundActive = audio.enabled && !audio.muted;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label="Audio and Motion Settings"
          className="w-72 border border-[#282724] bg-[#141414]/95 p-5 text-[#E7E0D4] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#282724] pb-3 mb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B39A70]">
              Acoustic & Motion
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close audio settings"
              className="text-[#77736B] hover:text-[#E7E0D4] p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E7E0D4]">
                {soundActive ? 'Sound On' : 'Sound Off'}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!audio.enabled) enableAudioFromGesture();
                  else updateAudio({ muted: !audio.muted });
                }}
                className="border border-[#282724] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#E7E0D4] hover:border-[#B39A70]"
              >
                {soundActive ? 'Mute (M)' : 'Enable (M)'}
              </button>
            </div>

            <label className="block">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736B] mb-1">
                <span>Master</span>
                <span className="tabular-nums">{Math.round(audio.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={audio.masterVolume}
                onChange={(e) => updateAudio({ masterVolume: parseFloat(e.target.value), enabled: true, muted: false })}
                className="w-full accent-[#B39A70]"
              />
            </label>

            <label className="block">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736B] mb-1">
                <span>Music</span>
                <span className="tabular-nums">{Math.round(audio.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={audio.musicVolume}
                onChange={(e) => updateAudio({ musicVolume: parseFloat(e.target.value), enabled: true })}
                className="w-full accent-[#B39A70]"
              />
            </label>

            <label className="block">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736B] mb-1">
                <span>Ambience</span>
                <span className="tabular-nums">{Math.round(audio.ambientVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={audio.ambientVolume}
                onChange={(e) => updateAudio({ ambientVolume: parseFloat(e.target.value), enabled: true })}
                className="w-full accent-[#B39A70]"
              />
            </label>

            <label className="block">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736B] mb-1">
                <span>Effects</span>
                <span className="tabular-nums">{Math.round(audio.effectsVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={audio.effectsVolume}
                onChange={(e) => updateAudio({ effectsVolume: parseFloat(e.target.value), enabled: true })}
                className="w-full accent-[#B39A70]"
              />
            </label>

            <div className="border-t border-[#282724] pt-3 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736B]">
                Reduce motion
              </span>
              <button
                type="button"
                onClick={() => setReducedMotion(!reducedMotion)}
                aria-pressed={reducedMotion}
                className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ${
                  reducedMotion
                    ? 'border-[#B39A70] text-[#B39A70]'
                    : 'border-[#282724] text-[#77736B] hover:text-[#E7E0D4]'
                }`}
              >
                {reducedMotion ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Architectural Pill-Free Control Strip */}
      <div className="flex items-center border border-[#282724] bg-[#141414]/95 text-[#E7E0D4]">
        <button
          type="button"
          onClick={() => {
            if (!audio.enabled) enableAudioFromGesture();
            else updateAudio({ muted: !audio.muted });
          }}
          className="inline-flex items-center gap-2.5 px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] hover:text-[#B39A70] transition-colors"
          aria-label={soundActive ? 'Mute museum sound' : 'Enable museum sound'}
        >
          {soundActive ? (
            <Volume2 className="w-3.5 h-3.5 text-[#B39A70]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-[#77736B]" />
          )}
          <span className="hidden sm:inline">{soundActive ? 'Sound On' : 'Sound Off'}</span>
        </button>

        <div className="w-px h-4 bg-[#282724]" />

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Open audio and accessibility controls"
          className="px-3 py-2.5 text-[#77736B] hover:text-[#E7E0D4] transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

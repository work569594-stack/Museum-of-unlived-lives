import { lazy, Suspense, useEffect } from 'react';
import { useMuseumStore } from './stores/useMuseumStore';
import { ThresholdScene } from './components/architecture/ThresholdScene';
import { MuseumHeader } from './components/navigation/MuseumHeader';
import { AudioControlDock } from './components/audio/AudioControlDock';
import { LightRingCursor } from './components/atmosphere/LightRingCursor';

const MuseumLobbyView = lazy(() =>
  import('./components/lobby/MuseumLobbyView').then((m) => ({ default: m.MuseumLobbyView }))
);
const ExhibitionRoomView = lazy(() =>
  import('./components/exhibitions/ExhibitionRoomView').then((m) => ({ default: m.ExhibitionRoomView }))
);
const AlternativeLifeView = lazy(() =>
  import('./features/alternative-life/AlternativeLifeView').then((m) => ({ default: m.AlternativeLifeView }))
);
const JournalView = lazy(() =>
  import('./features/journal/JournalView').then((m) => ({ default: m.JournalView }))
);
const MirrorRoomView = lazy(() =>
  import('./features/mirror-room/MirrorRoomView').then((m) => ({ default: m.MirrorRoomView }))
);
const ExitExperienceView = lazy(() =>
  import('./features/exit/ExitExperienceView').then((m) => ({ default: m.ExitExperienceView }))
);
const AdminCmsView = lazy(() =>
  import('./features/admin/AdminCmsView').then((m) => ({ default: m.AdminCmsView }))
);

function RoomTransitionFallback() {
  return (
    <div className="min-h-screen bg-[#090909] flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.24em] text-[#77736B]">
      Opening door...
    </div>
  );
}

export default function App() {
  const stage = useMuseumStore((s) => s.stage);
  const initialize = useMuseumStore((s) => s.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <div className="relative min-h-screen bg-[#090909] text-[#E7E0D4]">
      <LightRingCursor />
      <div aria-hidden="true" className="museum-grain fixed inset-0 z-50 pointer-events-none" />

      <MuseumHeader />

      <Suspense fallback={<RoomTransitionFallback />}>
        {stage === 'threshold' && <ThresholdScene />}
        {stage === 'lobby' && <MuseumLobbyView />}
        {stage === 'exhibition' && <ExhibitionRoomView />}
        {stage === 'alternative-life' && <AlternativeLifeView />}
        {stage === 'journal' && <JournalView />}
        {stage === 'mirror' && <MirrorRoomView />}
        {stage === 'exit' && <ExitExperienceView />}
        {stage === 'admin' && <AdminCmsView />}
      </Suspense>

      <AudioControlDock />
    </div>
  );
}

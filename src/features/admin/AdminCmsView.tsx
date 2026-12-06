import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, BarChart3, Eye, Plus, Save, Shield, Trash2 } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';
import type { Exhibition, MuseumAnalyticsSummary } from '../../types/museum';

export function AdminCmsView() {
  const setStage = useMuseumStore((s) => s.setStage);
  const adminToken = useMuseumStore((s) => s.adminToken);
  const setAdminToken = useMuseumStore((s) => s.setAdminToken);
  const refreshExhibitions = useMuseumStore((s) => s.refreshExhibitions);

  const [status, setStatus] = useState<{ configuredViaEnv: boolean; claimed: boolean } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<'exhibitions' | 'analytics'>('exhibitions');
  const [adminExhibitions, setAdminExhibitions] = useState<Exhibition[]>([]);
  const [analytics, setAnalytics] = useState<MuseumAnalyticsSummary | null>(null);
  const [editing, setEditing] = useState<Exhibition | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const loadAdminData = useCallback(async (token: string) => {
    const [exhRes, anaRes] = await Promise.all([
      fetch('/api/admin/exhibitions', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/admin/analytics', { headers: { Authorization: `Bearer ${token}` } }),
    ]);
    if (exhRes.ok) {
      const data = (await exhRes.json()) as { exhibitions: Exhibition[] };
      setAdminExhibitions(data.exhibitions);
    }
    if (anaRes.ok) {
      const data = (await anaRes.json()) as { analytics: MuseumAnalyticsSummary };
      setAnalytics(data.analytics);
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => setStatus(d as { configuredViaEnv: boolean; claimed: boolean }))
      .catch(() => setStatus({ configuredViaEnv: false, claimed: false }));
  }, []);

  useEffect(() => {
    if (adminToken) {
      void loadAdminData(adminToken);
    }
  }, [adminToken, loadAdminData]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const isClaimMode = status && !status.configuredViaEnv && !status.claimed;
    const endpoint = isClaimMode ? '/api/admin/claim' : '/api/admin/login';

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = (await res.json()) as { token?: string; error?: string };
    if (!res.ok || !data.token) {
      setAuthError(data.error || 'Curator verification failed.');
      return;
    }
    setAdminToken(data.token);
    setPasscode('');
  };

  const handleSaveExhibition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !adminToken) return;
    setSaveFeedback(null);
    const res = await fetch('/api/admin/exhibitions', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setSaveFeedback('Exhibition saved and published to catalog.');
      await loadAdminData(adminToken);
      await refreshExhibitions();
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      setSaveFeedback(err.error || 'Could not save exhibition.');
    }
  };

  const handleDeleteExhibition = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/exhibitions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      if (editing?.id === id) setEditing(null);
      await loadAdminData(adminToken);
      await refreshExhibitions();
    }
  };

  const handleCreateNew = () => {
    const nextNum = adminExhibitions.length + 1;
    const id = `exh-${Date.now()}`;
    setEditing({
      id,
      slug: `room-${nextNum}-${Date.now().toString().slice(-4)}`,
      roomNumber: `Room ${String(nextNum).padStart(2, '0')}`,
      title: 'Untitled Unlived Room',
      subtitle: 'A quiet room added by the curator',
      premise: 'Describe the choice or turning point explored in this room.',
      openingPassage: 'Write the opening threshold passage visitors read upon entering.',
      narrative: ['Write the first reflection paragraph for this exhibition.'],
      closingLine: 'Every room holds only one possibility.',
      reflectionPrompt: 'What did this room bring back to mind?',
      choicePrompt: 'Choose how to step out of this exhibition:',
      choices: [
        {
          id: 'c1',
          label: 'Leave quietly',
          outcomeTitle: 'Quiet Departure',
          outcomeText: 'You close the door gently behind you.',
        },
      ],
      environmentConfig: {
        accentHex: '#B39A70',
        lightTintHex: '#B39A70',
        fogHex: '#090909',
        ambientTone: 'tungsten',
        architecturalSymbol: 'arch',
        lightDirection: 'Warm museum spotlight',
        roomLabel: 'Curated Wing',
      },
      soundscape: 'lobby',
      themeTag: 'Curated Addition',
      published: true,
      sortOrder: nextNum,
      artifacts: [
        {
          id: `art-${Date.now()}`,
          exhibitionId: id,
          accessionNumber: `ACC. ${String(nextNum).padStart(2, '0')}.01`,
          title: 'First Archival Object',
          subtitle: 'Added via Curator Office',
          artifactType: 'object',
          description: 'A physical trace recovered from this unlived life.',
          narrativeContent: 'Write the narrative revealed when a visitor opens this artifact.',
          sortOrder: 1,
        },
      ],
    });
  };

  if (!adminToken) {
    const isClaimMode = status && !status.configuredViaEnv && !status.claimed;
    return (
      <main className="min-h-screen bg-[#090909] text-[#E7E0D4] px-6 py-16">
        <div className="mx-auto max-w-md border border-[#282724] bg-[#141414] p-8 space-y-6">
          <button
            type="button"
            onClick={() => setStage('lobby')}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#77736B] hover:text-[#E7E0D4]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Museum</span>
          </button>

          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
              <Shield className="w-3.5 h-3.5" />
              <span>Curator Office</span>
            </div>
            <h1 className="font-display text-3xl text-[#F2EFEA] mt-2">
              {isClaimMode ? 'Claim Curator Passcode' : 'Curator Sign In'}
            </h1>
            <p className="text-xs text-[#77736B] mt-2 leading-relaxed">
              {isClaimMode
                ? 'No ADMIN_PASSCODE environment secret is set yet. Choose an initial curator passcode (minimum 6 characters) to lock and manage museum exhibitions.'
                : 'Enter your server-verified curator passcode to manage exhibitions, artifacts, and anonymous museum analytics.'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <input
              type="password"
              required
              minLength={isClaimMode ? 6 : 1}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={isClaimMode ? 'Set curator passcode (6+ chars)' : 'Curator passcode'}
              className="w-full border border-[#282724] bg-[#090909] p-3 text-sm text-[#F2EFEA]"
            />
            {authError && <p className="text-xs text-[#B39A70]">{authError}</p>}
            <button
              type="submit"
              className="w-full border border-[#B39A70] py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#F2EFEA] hover:bg-[#1E1C18]"
            >
              {isClaimMode ? 'Claim Curator Office' : 'Unlock Curator Office'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090909] text-[#E7E0D4] pb-24">
      <div className="mx-auto max-w-7xl px-6 pt-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#282724] pb-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
              Curator Office · Server-Verified Session
            </p>
            <h1 className="font-display text-4xl text-[#F2EFEA] mt-1">
              Museum CMS & Privacy-Safe Analytics
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTab('exhibitions')}
              className={`px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] border ${
                tab === 'exhibitions' ? 'border-[#B39A70] text-[#F2EFEA]' : 'border-[#282724] text-[#77736B]'
              }`}
            >
              Exhibitions ({adminExhibitions.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('analytics')}
              className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] border ${
                tab === 'analytics' ? 'border-[#B39A70] text-[#F2EFEA]' : 'border-[#282724] text-[#77736B]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Analytics</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminToken(null)}
              className="px-3 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#77736B] hover:text-[#E7E0D4]"
            >
              Lock
            </button>
          </div>
        </div>

        {tab === 'exhibitions' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#77736B]">
                  All Exhibitions
                </span>
                <button
                  type="button"
                  onClick={handleCreateNew}
                  className="inline-flex items-center gap-1.5 border border-[#B39A70]/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F2EFEA]"
                >
                  <Plus className="w-3.5 h-3.5 text-[#B39A70]" />
                  <span>New Room</span>
                </button>
              </div>

              {adminExhibitions.map((exh) => (
                <div
                  key={exh.id}
                  className={`border p-4 flex items-center justify-between gap-3 ${
                    editing?.id === exh.id ? 'border-[#B39A70] bg-[#161410]' : 'border-[#282724] bg-[#141414]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditing(structuredClone(exh))}
                    className="text-left flex-1"
                  >
                    <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                      {exh.roomNumber} · {exh.published ? 'Published' : 'Draft'}
                    </span>
                    <span className="font-display text-xl text-[#F2EFEA]">{exh.title}</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStage('exhibition', exh.slug)}
                      title="Preview Room"
                      className="p-1.5 text-[#77736B] hover:text-[#B39A70]"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteExhibition(exh.id)}
                      title="Delete Room"
                      className="p-1.5 text-[#77736B] hover:text-[#E7E0D4]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-7">
              {editing ? (
                <form onSubmit={handleSaveExhibition} className="border border-[#282724] bg-[#141414] p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#282724] pb-3">
                    <h2 className="font-display text-2xl text-[#F2EFEA]">Editing: {editing.title}</h2>
                    <label className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
                      <input
                        type="checkbox"
                        checked={editing.published}
                        onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                      />
                      <span>Published</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase text-[#77736B]">Room #</span>
                      <input
                        type="text"
                        value={editing.roomNumber}
                        onChange={(e) => setEditing({ ...editing, roomNumber: e.target.value })}
                        className="mt-1 w-full border border-[#282724] bg-[#090909] p-2 text-sm text-[#F2EFEA]"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase text-[#77736B]">Sort Order</span>
                      <input
                        type="number"
                        value={editing.sortOrder}
                        onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                        className="mt-1 w-full border border-[#282724] bg-[#090909] p-2 text-sm text-[#F2EFEA]"
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase text-[#77736B]">Theme Tag</span>
                      <input
                        type="text"
                        value={editing.themeTag}
                        onChange={(e) => setEditing({ ...editing, themeTag: e.target.value })}
                        className="mt-1 w-full border border-[#282724] bg-[#090909] p-2 text-sm text-[#F2EFEA]"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase text-[#77736B]">Title</span>
                    <input
                      type="text"
                      value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                      className="mt-1 w-full border border-[#282724] bg-[#090909] p-2.5 text-sm text-[#F2EFEA]"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase text-[#77736B]">Subtitle</span>
                    <input
                      type="text"
                      value={editing.subtitle}
                      onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                      className="mt-1 w-full border border-[#282724] bg-[#090909] p-2.5 text-sm text-[#F2EFEA]"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase text-[#77736B]">Premise</span>
                    <textarea
                      rows={2}
                      value={editing.premise}
                      onChange={(e) => setEditing({ ...editing, premise: e.target.value })}
                      className="mt-1 w-full border border-[#282724] bg-[#090909] p-2.5 text-sm text-[#F2EFEA]"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono text-[10px] uppercase text-[#77736B]">Closing Line</span>
                    <textarea
                      rows={2}
                      value={editing.closingLine}
                      onChange={(e) => setEditing({ ...editing, closingLine: e.target.value })}
                      className="mt-1 w-full border border-[#282724] bg-[#090909] p-2.5 text-sm text-[#F2EFEA]"
                    />
                  </label>

                  <div className="border-t border-[#282724] pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B39A70] mb-3">
                      Artifacts ({editing.artifacts.length})
                    </p>
                    <div className="space-y-3">
                      {editing.artifacts.map((art, idx) => (
                        <div key={art.id} className="border border-[#282724] bg-[#090909] p-3 space-y-2">
                          <input
                            type="text"
                            value={art.title}
                            onChange={(e) => {
                              const nextArts = [...editing.artifacts];
                              nextArts[idx] = { ...art, title: e.target.value };
                              setEditing({ ...editing, artifacts: nextArts });
                            }}
                            className="w-full border border-[#282724] bg-[#141414] px-2.5 py-1.5 text-sm text-[#F2EFEA]"
                          />
                          <textarea
                            rows={2}
                            value={art.narrativeContent}
                            onChange={(e) => {
                              const nextArts = [...editing.artifacts];
                              nextArts[idx] = { ...art, narrativeContent: e.target.value };
                              setEditing({ ...editing, artifacts: nextArts });
                            }}
                            className="w-full border border-[#282724] bg-[#141414] px-2.5 py-1.5 text-xs text-[#E7E0D4]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {saveFeedback && <p className="text-xs text-[#B39A70]">{saveFeedback}</p>}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 border border-[#B39A70] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-[#F2EFEA]"
                  >
                    <Save className="w-3.5 h-3.5 text-[#B39A70]" />
                    <span>Save Exhibition</span>
                  </button>
                </form>
              ) : (
                <div className="border border-[#282724] bg-[#11100F] p-10 text-center">
                  <p className="font-display text-2xl text-[#F2EFEA]">Select an exhibition on the left to edit</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <p className="text-xs text-[#77736B]">
              Aggregated, anonymous museum metrics only. Personal reflections and unsent letters are never accessible in analytics.
            </p>
            {analytics && (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="border border-[#282724] bg-[#141414] p-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                      Visitor Sessions
                    </span>
                    <p className="font-display text-3xl text-[#F2EFEA] mt-2 tabular-nums">
                      {analytics.totalSessions}
                    </p>
                  </div>
                  <div className="border border-[#282724] bg-[#141414] p-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                      Exhibition Entries
                    </span>
                    <p className="font-display text-3xl text-[#F2EFEA] mt-2 tabular-nums">
                      {analytics.totalExhibitionEntries}
                    </p>
                  </div>
                  <div className="border border-[#282724] bg-[#141414] p-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                      Artifact Discoveries
                    </span>
                    <p className="font-display text-3xl text-[#F2EFEA] mt-2 tabular-nums">
                      {analytics.totalArtifactDiscoveries}
                    </p>
                  </div>
                  <div className="border border-[#282724] bg-[#141414] p-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                      Audio Consent Rate
                    </span>
                    <p className="font-display text-3xl text-[#F2EFEA] mt-2 tabular-nums">
                      {analytics.audioUsageRate}%
                    </p>
                  </div>
                </div>

                <div className="border border-[#282724] bg-[#141414] overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#282724] font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                      <tr>
                        <th className="p-4">Exhibition</th>
                        <th className="p-4">Visits</th>
                        <th className="p-4">Completions</th>
                        <th className="p-4">Avg Time (s)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#282724]/60">
                      {analytics.exhibitionStats.map((row) => (
                        <tr key={row.exhibitionId}>
                          <td className="p-4 text-[#F2EFEA]">{row.title}</td>
                          <td className="p-4 font-mono tabular-nums text-[#E7E0D4]">{row.visits}</td>
                          <td className="p-4 font-mono tabular-nums text-[#E7E0D4]">{row.completions}</td>
                          <td className="p-4 font-mono tabular-nums text-[#77736B]">{row.avgTimeSpent}s</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

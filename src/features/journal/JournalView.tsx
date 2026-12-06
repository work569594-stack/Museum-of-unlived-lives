import { useState } from 'react';
import { ArrowLeft, Download, Lock, LogOut, Trash2, UserCheck } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';
import type { JournalEntry } from '../../types/museum';

export function JournalView() {
  const setStage = useMuseumStore((s) => s.setStage);
  const journal = useMuseumStore((s) => s.journal);
  const addJournalEntry = useMuseumStore((s) => s.addJournalEntry);
  const removeJournalEntry = useMuseumStore((s) => s.removeJournalEntry);
  const user = useMuseumStore((s) => s.user);
  const loginVisitor = useMuseumStore((s) => s.loginVisitor);
  const registerVisitor = useMuseumStore((s) => s.registerVisitor);
  const logoutVisitor = useMuseumStore((s) => s.logoutVisitor);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [entryType, setEntryType] = useState<JournalEntry['entryType']>('reflection');
  const [filter, setFilter] = useState<string>('all');

  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const handleCompose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await addJournalEntry({
      entryType,
      title: title.trim() || 'Quiet Note',
      content: content.trim(),
    });
    setTitle('');
    setContent('');
  };

  const handleExportMarkdown = () => {
    const lines = [
      '# Things I Left Behind — Private Museum Notes',
      `Saved: ${new Date().toLocaleString()}`,
      '',
      ...journal.flatMap((j) => [
        `## ${j.title}`,
        `Kind: ${j.entryType.replace('_', ' ')} | Date: ${new Date(j.createdAt).toLocaleString()}`,
        '',
        j.content,
        '',
        '---',
        '',
      ]),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'things-i-left-behind.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    const res =
      authMode === 'login'
        ? await loginVisitor(email, password)
        : await registerVisitor(email, password, displayName);
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError(res.error || 'Could not sign in.');
    } else {
      setShowAuth(false);
      setPassword('');
    }
  };

  const filtered = filter === 'all' ? journal : journal.filter((j) => j.entryType === filter);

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

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#282724] pb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
              <Lock className="w-3.5 h-3.5" />
              <span>Private Shelf · {user ? `Synced (${user.email})` : 'Saved on This Device'}</span>
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-light text-[#F2EFEA] mt-3">
              Things I <em className="italic">Left</em> Behind
            </h1>
            <p className="mt-3 text-sm text-[#E7E0D4]/75 max-w-xl leading-relaxed">
              Your notes, unsent letters, and saved lines live right here. Nothing on this page is ever shown to anyone else.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportMarkdown}
              disabled={journal.length === 0}
              className="inline-flex items-center gap-2 border border-[#282724] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#E7E0D4] hover:border-[#B39A70] disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5 text-[#B39A70]" />
              <span>Download Notes</span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={logoutVisitor}
                className="inline-flex items-center gap-2 border border-[#282724] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736B] hover:text-[#E7E0D4]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuth((v) => !v)}
                className="inline-flex items-center gap-2 border border-[#B39A70]/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2EFEA] hover:border-[#B39A70]"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#B39A70]" />
                <span>Keep Across Devices</span>
              </button>
            )}
          </div>
        </div>

        {showAuth && !user && (
          <section className="mt-8 border border-[#282724] bg-[#141414] p-6 sm:p-8 max-w-xl">
            <div className="flex items-center justify-between border-b border-[#282724] pb-4 mb-5">
              <h2 className="font-display text-2xl text-[#F2EFEA]">
                {authMode === 'login' ? 'Sign In to Your Shelf' : 'Make an Optional Account'}
              </h2>
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B39A70]"
              >
                {authMode === 'login' ? 'New here?' : 'Already have one?'}
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                    Name
                  </span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Visitor"
                    className="mt-1 w-full border border-[#282724] bg-[#090909] p-2.5 text-sm text-[#F2EFEA]"
                  />
                </label>
              )}
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                  Email
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full border border-[#282724] bg-[#090909] p-2.5 text-sm text-[#F2EFEA]"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#77736B]">
                  Password
                </span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full border border-[#282724] bg-[#090909] p-2.5 text-sm text-[#F2EFEA]"
                />
              </label>
              {authError && <p className="text-xs text-[#B39A70]">{authError}</p>}
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="border border-[#B39A70] px-5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2EFEA]"
                >
                  {authBusy ? 'Wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAuth(false)}
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#77736B] px-3 py-2"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10">
          <form onSubmit={handleCompose} className="lg:col-span-5 border border-[#282724] bg-[#141414] p-6 space-y-4 h-fit">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B39A70]">
              Write a Quiet Note
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['reflection', 'Thought'],
                  ['unsent_letter', 'Unsent Letter'],
                  ['exhibition_note', 'Room Note'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setEntryType(val)}
                  className={`px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] border ${
                    entryType === val
                      ? 'border-[#B39A70] text-[#B39A70]'
                      : 'border-[#282724] text-[#77736B]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (optional)"
              className="w-full border border-[#282724] bg-[#090909] p-3 text-sm text-[#F2EFEA] placeholder:text-[#77736B]"
            />
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write what is on your mind..."
              className="w-full border border-[#282724] bg-[#090909] p-3 text-sm text-[#F2EFEA] placeholder:text-[#77736B]"
            />
            <button
              type="submit"
              disabled={!content.trim()}
              className="w-full border border-[#B39A70]/60 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2EFEA] hover:border-[#B39A70] disabled:opacity-40"
            >
              Save Privately
            </button>
          </form>

          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#282724] pb-4">
              {[
                ['all', 'All'],
                ['reflection', 'Thoughts'],
                ['unsent_letter', 'Unsent Letters'],
                ['fragment', 'Saved Lines'],
                ['alternative_life', 'Other Lives'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] ${
                    filter === id ? 'bg-[#282724] text-[#F2EFEA]' : 'text-[#77736B] hover:text-[#E7E0D4]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="border border-[#282724] bg-[#11100F] p-10 text-center">
                <p className="font-display text-2xl text-[#F2EFEA]">Nothing saved here yet.</p>
                <p className="text-xs text-[#77736B] mt-2">
                  Save a line from any room or write a private note on the left.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#282724] border-t border-b border-[#282724]">
                {filtered.map((entry) => (
                  <article key={entry.id} className="py-6 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B39A70]">
                          {entry.entryType.replace('_', ' ')} · {new Date(entry.createdAt).toLocaleDateString()}
                        </p>
                        <h3 className="font-display text-2xl text-[#F2EFEA] mt-1">{entry.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeJournalEntry(entry.id)}
                        aria-label={`Delete ${entry.title}`}
                        className="text-[#77736B] hover:text-[#E7E0D4] p-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-[#E7E0D4]/85 whitespace-pre-line leading-relaxed">
                      {entry.content}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

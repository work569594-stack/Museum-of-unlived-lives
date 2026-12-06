import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { BookmarkPlus, Check, Copy, Download, Image as ImageIcon } from 'lucide-react';
import { useMuseumStore } from '../../stores/useMuseumStore';

export function ExitExperienceView() {
  const exhibitions = useMuseumStore((s) => s.exhibitions);
  const progress = useMuseumStore((s) => s.progress);
  const addJournalEntry = useMuseumStore((s) => s.addJournalEntry);
  const setStage = useMuseumStore((s) => s.setStage);

  const [optionalNote, setOptionalNote] = useState('');
  const [includeNoteOnShareCard, setIncludeNoteOnShareCard] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToJournal, setSavedToJournal] = useState(false);
  const [exitedFinal, setExitedFinal] = useState(false);

  const visitDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const visitedRooms = exhibitions.filter((e) => progress.visitedExhibitions.includes(e.id));
  const discoveredArtifactsCount = Object.values(progress.artifactStates).filter(
    (st) => st !== 'undiscovered'
  ).length;
  const stampsCount = progress.secretStamps.length;

  const selectedPassage =
    progress.selectedPassage ||
    visitedRooms[visitedRooms.length - 1]?.closingLine ||
    "You can't walk every road.\nBut you are standing on one.";

  const closingMessage =
    visitedRooms.length > 0
      ? `You visited ${visitedRooms.length} ${visitedRooms.length === 1 ? 'room' : 'rooms'}, looked at ${discoveredArtifactsCount} ${
          discoveredArtifactsCount === 1 ? 'object' : 'objects'
        }, and found ${stampsCount} hidden ${stampsCount === 1 ? 'stamp' : 'stamps'}. None of those stories belongs to someone else now—only the step you take outside.`
      : 'You stood briefly in the hall and chose to step back outside into the daylight.';

  const receiptText = [
    'THE MUSEUM OF UNLIVED LIVES',
    'VISITOR RECEIPT',
    `Date: ${visitDate}`,
    `Rooms Seen (${visitedRooms.length}): ${
      visitedRooms.length > 0 ? visitedRooms.map((r) => r.title).join(', ') : 'Front Hall'
    }`,
    `Objects Opened: ${discoveredArtifactsCount}`,
    `Gold Stamps Found: ${stampsCount}`,
    '',
    `Saved Line: "${selectedPassage}"`,
    optionalNote.trim() ? `\nPersonal Note: ${optionalNote.trim()}` : '',
    `\n${closingMessage}`,
    '\nThank you for visiting. The lives you saw were not yours. The one you leave with is.',
  ]
    .filter(Boolean)
    .join('\n');

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFillColor(242, 239, 234);
    doc.rect(0, 0, 595, 842, 'F');

    doc.setTextColor(20, 20, 20);
    doc.setFont('times', 'normal');
    doc.setFontSize(10);
    doc.text('THE MUSEUM OF UNLIVED LIVES', 60, 72);
    doc.setFontSize(22);
    doc.text('Visitor Receipt', 60, 104);

    doc.setDrawColor(179, 154, 112);
    doc.line(60, 122, 535, 122);

    doc.setFontSize(11);
    doc.text(`Date: ${visitDate}`, 60, 154);
    doc.text(`Rooms Seen: ${visitedRooms.length}`, 60, 174);
    doc.text(`Objects Opened: ${discoveredArtifactsCount}`, 60, 194);
    doc.text(`Gold Stamps Found: ${stampsCount}`, 60, 214);

    let y = 250;
    if (visitedRooms.length > 0) {
      doc.setFont('times', 'italic');
      doc.text('Rooms You Entered:', 60, y);
      y += 18;
      doc.setFont('times', 'normal');
      visitedRooms.forEach((room) => {
        doc.text(`- ${room.roomNumber}: ${room.title}`, 72, y);
        y += 16;
      });
      y += 12;
    }

    doc.setFont('times', 'italic');
    doc.setFontSize(14);
    const passageLines = doc.splitTextToSize(`"${selectedPassage}"`, 475);
    doc.text(passageLines, 60, y);
    y += passageLines.length * 18 + 22;

    if (optionalNote.trim()) {
      doc.setFont('times', 'normal');
      doc.setFontSize(11);
      const noteLines = doc.splitTextToSize(`Your Note: ${optionalNote.trim()}`, 475);
      doc.text(noteLines, 60, y);
      y += noteLines.length * 16 + 20;
    }

    doc.setFont('times', 'normal');
    doc.setFontSize(11);
    const closingLines = doc.splitTextToSize(closingMessage, 475);
    doc.text(closingLines, 60, y);

    doc.setDrawColor(40, 39, 36);
    doc.line(60, 740, 535, 740);
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.text('Thank you for visiting. The lives you saw were not yours. The one you leave with is.', 60, 766);

    doc.save('museum-of-unlived-lives-receipt.pdf');
  };

  const handleDownloadShareCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#090909';
    ctx.fillRect(0, 0, 1200, 675);

    ctx.strokeStyle = '#B39A70';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(42, 42, 1116, 591);

    ctx.fillStyle = '#B39A70';
    ctx.font = '18px monospace';
    ctx.fillText('THE MUSEUM OF UNLIVED LIVES', 86, 108);

    ctx.fillStyle = '#77736B';
    ctx.font = '16px monospace';
    ctx.fillText(
      `${visitDate}   ·   ${visitedRooms.length} ROOMS   ·   ${stampsCount} GOLD STAMPS`,
      86,
      146
    );

    ctx.fillStyle = '#F2EFEA';
    ctx.font = 'italic 36px Georgia, serif';
    const words = `"${selectedPassage.replace(/\n+/g, ' ')}"`.split(' ');
    let line = '';
    let y = 260;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 1010) {
        ctx.fillText(line, 86, y);
        line = w;
        y += 50;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 86, y);

    if (includeNoteOnShareCard && optionalNote.trim()) {
      ctx.fillStyle = '#E7E0D4';
      ctx.font = '20px Georgia, serif';
      ctx.fillText(optionalNote.trim().slice(0, 90), 86, y + 70);
    }

    ctx.fillStyle = '#77736B';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('The lives you saw were not yours. The one you leave with is.', 86, 588);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'museum-visitor-card.png';
    a.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receiptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveReceipt = async () => {
    await addJournalEntry({
      entryType: 'reflection',
      title: `Visitor Receipt · ${visitDate}`,
      content: receiptText,
    });
    setSavedToJournal(true);
  };

  if (exitedFinal) {
    return (
      <main className="min-h-screen bg-[#F2EFEA] text-[#141414] flex flex-col items-center justify-center px-6 py-24 text-center transition-colors duration-1000">
        <div className="max-w-xl space-y-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#77736B]">
            Daylight · Outside
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-light leading-[1.2] text-[#141414]">
            Thank you for visiting.
          </h1>
          <p className="font-poetic italic text-2xl sm:text-3xl text-[#282724] leading-[1.42]">
            The lives you saw were not yours.
            <br />
            The one you leave with is.
          </p>
          <div className="pt-6 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                setExitedFinal(false);
                setStage('lobby');
              }}
              className="border border-[#141414] px-8 py-3.5 font-mono text-xs uppercase tracking-[0.22em] text-[#141414] hover:bg-[#141414] hover:text-[#F2EFEA] transition-colors"
            >
              RETURN TO THE WORLD
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#1D1B18] via-[#E7E0D4] to-[#F2EFEA] text-[#141414] pb-28 transition-colors duration-1000">
      <div className="mx-auto max-w-3xl px-6 pt-14 space-y-12">
        <div className="text-center space-y-3 text-[#F2EFEA] bg-[#141414]/88 p-8 border border-[#282724]">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#B39A70]">
            The Exit Hall
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-light">
            Stepping Into <em className="italic">Daylight</em>
          </h1>
          <p className="text-sm text-[#E7E0D4]/80 max-w-lg mx-auto">
            Before you go outside, take your paper receipt—or leave it gently on the desk.
          </p>
        </div>

        {/* Printed Paper Receipt */}
        <article className="border border-[#282724]/30 bg-[#F7F4EE] text-[#141414] p-8 sm:p-12 shadow-xl space-y-7">
          <div className="border-b border-[#282724]/25 pb-5 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#77736B]">
                The Museum of Unlived Lives
              </p>
              <h2 className="font-display text-3xl text-[#141414] mt-1">Visitor Receipt</h2>
            </div>
            <span className="font-mono text-xs text-[#77736B] tabular-nums">{visitDate}</span>
          </div>

          <div className="grid grid-cols-3 gap-6 border-b border-[#282724]/15 pb-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
                Rooms Seen
              </p>
              <p className="font-display text-2xl mt-1 tabular-nums">{visitedRooms.length}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
                Objects Opened
              </p>
              <p className="font-display text-2xl mt-1 tabular-nums">{discoveredArtifactsCount}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
                Gold Stamps
              </p>
              <p className="font-display text-2xl mt-1 tabular-nums">{stampsCount}</p>
            </div>
          </div>

          {visitedRooms.length > 0 && (
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B] mb-2">
                Doors Opened
              </p>
              <p className="text-sm text-[#282724] leading-relaxed">
                {visitedRooms.map((r) => `Room ${r.roomNumber} (${r.title})`).join(' · ')}
              </p>
            </div>
          )}

          <div className="border-t border-b border-[#282724]/15 py-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B] mb-2">
              Saved Line
            </p>
            <blockquote className="font-poetic italic text-2xl sm:text-3xl text-[#141414] whitespace-pre-line leading-relaxed">
              “{selectedPassage}”
            </blockquote>
          </div>

          <div>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#77736B]">
                One Short Note for Yourself (Stays Private)
              </span>
              <textarea
                rows={2}
                value={optionalNote}
                onChange={(e) => setOptionalNote(e.target.value)}
                placeholder="Write one simple line to carry outside..."
                className="mt-2 w-full border border-[#282724]/25 bg-white/70 p-3 text-sm text-[#141414] placeholder:text-[#77736B] focus:border-[#141414] focus:outline-none"
              />
            </label>
            {optionalNote.trim() && (
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-[#282724] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeNoteOnShareCard}
                  onChange={(e) => setIncludeNoteOnShareCard(e.target.checked)}
                />
                <span>Include my note on the image card</span>
              </label>
            )}
          </div>

          <p className="text-sm text-[#282724] leading-relaxed">{closingMessage}</p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 border border-[#141414] bg-[#141414] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2EFEA] hover:bg-[#282724]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save PDF</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadShareCard}
              className="inline-flex items-center gap-2 border border-[#282724]/40 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#141414] hover:border-[#141414]"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Image Card</span>
            </button>

            <button
              type="button"
              onClick={handleSaveReceipt}
              className="inline-flex items-center gap-2 border border-[#282724]/40 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#141414] hover:border-[#141414]"
            >
              {savedToJournal ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
              <span>{savedToJournal ? 'Saved' : 'Keep in Notes'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 border border-[#282724]/40 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#141414] hover:border-[#141414]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>
          </div>
        </article>

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => setExitedFinal(true)}
            className="border border-[#141414] bg-[#141414] px-10 py-4 font-mono text-xs uppercase tracking-[0.24em] text-[#F2EFEA] hover:bg-[#282724] transition-colors"
          >
            Step Out Into Daylight
          </button>
        </div>
      </div>
    </main>
  );
}

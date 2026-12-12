import { useId, useMemo, useState, type ReactNode } from 'react';
import { AlertCircle, Camera, CheckCircle2, ChevronDown, Flag, Info, Users } from 'lucide-react';
import type { GamePack } from '@/types';
import type { ReviewSnapshot, ReviewTeam } from '@/lib/sharedReview';
import { huntGoals, reachedGoals } from '@/lib/huntGoals';
import { PATH_COLORS, relativeTime } from './common';
import { PathPill } from './ui';

interface DashboardProps {
  snapshot: ReviewSnapshot;
  pack: GamePack;
  /** Ticking clock from LeaderView, so "Last progress…" stays fresh between polls. */
  now: number;
}

interface TeamRow {
  team: ReviewTeam;
  /** null = this team's phone hasn't reported progress (unknown, not 0%). */
  done: Set<string> | null;
  photos: number;
  photoClues: Set<string>;
  finished: boolean;
}

/**
 * Leader's live overview: who has joined, how far each team has got, and how
 * many photos they've sent. Completed clues and sent photos are counted
 * separately on purpose; a sent photo isn't proof a clue is done, and a
 * finished clue may have no photo shared yet.
 */
export function LeaderDashboard({ snapshot, pack, now }: DashboardProps) {
  const goals = useMemo(() => huntGoals(pack), [pack]);
  const total = goals.length;
  const choice = pack.playMode === 'choice';
  const units = choice ? 'categories' : 'clues';
  const [showGrid, setShowGrid] = useState(false);
  const gridId = useId();

  const rows = useMemo<TeamRow[]>(() => {
    return [...snapshot.teams]
      .sort((a, b) => a.joinedAt - b.joinedAt)
      .map(team => {
        const sent = snapshot.photos.filter(photo => photo.teamId === team.id);
        const done = team.progress ? reachedGoals(goals, team.progress.completedChallengeIds) : null;
        return {
          team,
          done,
          photos: sent.length,
          photoClues: reachedGoals(goals, sent.map(photo => photo.challengeId)),
          finished: Boolean(done && total > 0 && done.size >= total),
        };
      });
  }, [snapshot.teams, snapshot.photos, goals, total]);

  const reporting = rows.filter(row => row.done).length;
  const finished = rows.filter(row => row.finished).length;

  return (
    <section aria-labelledby="sr-progress" className="min-w-0">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <h2 id="sr-progress" tabIndex={-1} className="scroll-mt-4 font-display text-3xl focus:outline-none">Team progress</h2>
        <p className="text-sm font-semibold text-ink/65">{total} {units} in {pack.title}</p>
      </div>

      <dl className="grid grid-cols-3 gap-2 sm:gap-3">
        <Stat icon={<Users className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />} label={rows.length === 1 ? 'Team joined' : 'Teams joined'} value={rows.length} tint="#E0F3FF" />
        <Stat icon={<Flag className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />} label={choice ? 'All categories' : 'Finished'} value={finished} tint="#E7F8D8" detail={rows.length ? `of ${rows.length}` : undefined} />
        <Stat icon={<Camera className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />} label="Photos sent" value={snapshot.photos.length} tint="#FFF4D9" />
      </dl>

      {rows.length === 0 ? (
        <div className="mt-3 rounded-2xl border-2 border-dashed border-ink/35 bg-cream p-4 text-center">
          <p className="font-display text-xl">No teams yet</p>
          <p className="mt-1 text-sm font-semibold text-ink/70">Share the QR code. Teams appear here as soon as they join, and their progress fills in as they play.</p>
        </div>
      ) : (
        <>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="Teams">
            {rows.map(row => <TeamCard units={units} key={row.team.id} row={row} total={total} now={now} />)}
          </ul>

          {reporting < rows.length && (
            <p className="mt-2 flex gap-2 text-xs font-semibold leading-snug text-ink/65">
              <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" strokeWidth={2.75} aria-hidden="true" />
              <span>
                {reporting === 0 ? 'No team has reported progress yet.' : `${rows.length - reporting} ${rows.length - reporting === 1 ? 'team hasn’t' : 'teams haven’t'} reported progress yet.`}
                {' '}Progress appears when a team starts the hunt. A phone on an older version of the app may only show photos sent.
              </span>
            </p>
          )}

          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowGrid(v => !v)}
              aria-expanded={showGrid}
              aria-controls={gridId}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-1 text-sm font-extrabold text-ink/80 underline underline-offset-4 hover:text-ink"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${showGrid ? 'rotate-180' : ''}`} strokeWidth={3} aria-hidden="true" />
              {showGrid ? 'Hide' : 'Show'} {choice ? 'category grid' : 'clue-by-clue grid'}
            </button>
            <div id={gridId} hidden={!showGrid}>
              {showGrid && <ClueGrid rows={rows} choice={choice} clues={goals.map((g,i) => ({ ...g, number: i + 1 }))} />}
            </div>
          </div>
        </>
      )}

      <p className="mt-3 text-xs font-semibold leading-snug text-ink/60">
        Teams catch up when they reopen the app online.
        {' '}Waiting counts reflect the last report and exclude photos taken with auto-send off.
      </p>
    </section>
  );
}

// ── Pieces ──────────────────────────────────────────────────────────────────

function Stat({ icon, label, value, tint, detail }: { icon: ReactNode; label: string; value: number; tint: string; detail?: string }) {
  return (
    <div className="rounded-2xl border-2 border-ink p-2.5 text-center shadow-[3px_3px_0_0_#2E2459] sm:p-3" style={{ backgroundColor: tint }}>
      <dt className="flex items-center justify-center gap-1 text-[0.68rem] font-extrabold uppercase leading-tight tracking-wide text-ink/70 sm:text-xs">
        <span className="hidden sm:inline">{icon}</span>{label}
      </dt>
      <dd className="mt-1 font-display text-3xl leading-none">
        {value}
        {detail && <span className="ml-1 font-body text-xs font-extrabold text-ink/60">{detail}</span>}
      </dd>
    </div>
  );
}

function TeamCard({ row, total, now, units }: { units: string; row: TeamRow; total: number; now: number }) {
  const { team, done, photos, finished } = row;
  const count = done?.size ?? 0;
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;
  const fill = (team.pathId && PATH_COLORS[team.pathId]) || '#58CC02';
  const progressLabel = `${team.name}: ${count} of ${total} ${units} completed`;

  const status = team.photoStatus;
  const waiting = status?.queuedUploads ?? 0;
  const removals = status?.pendingDeletes ?? 0;

  return (
    <li className={`min-w-0 rounded-2xl border-2 border-ink px-3 py-2 ${status?.hasError ? 'bg-coral-soft' : 'bg-cream'}`}>
      <div className="flex items-center gap-2">
        <PathPill pathId={team.pathId} />
        <p className="min-w-0 flex-1 break-words font-display text-lg leading-tight">{team.name}</p>
        <p className="flex shrink-0 items-center gap-1 text-sm font-extrabold">
          <Camera className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />
          {photos} <span className="sr-only">{photos === 1 ? 'photo' : 'photos'}</span><span aria-hidden="true">sent</span>
        </p>
      </div>
      {done ? (
        <div className="mt-1.5 flex items-center gap-2 text-sm font-extrabold">
          <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white"
            role="progressbar" aria-label={progressLabel} aria-valuemin={0} aria-valuemax={total} aria-valuenow={count}>
            <div className={`h-full ${finished ? '' : 'progress-stripes'}`} style={{ width: `${percent}%`, backgroundColor: finished ? '#58CC02' : fill }} />
          </div>
          {finished ? <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> All {units} done</span> : <span>{count} of {total} {units}</span>}
        </div>
      ) : (
        <p className="mt-1.5 text-xs font-bold text-ink/75">Waiting for first progress update · joined {relativeTime(team.joinedAt, now)}</p>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-bold text-ink/75">
        {team.progress && <span>Last progress {relativeTime(team.progress.updatedAt, now)} ·</span>}
        {status ? <>
          <span>Auto-send {status.autoSend ? 'on' : 'off'}</span>
          <span className="text-ink/65">· reported {relativeTime(status.updatedAt, now)}</span>
          {waiting > 0 && <span className="rounded-full bg-sun-soft px-1.5 font-extrabold text-ink">{waiting} {waiting === 1 ? 'photo' : 'photos'} waiting</span>}
          {removals > 0 && <span>{removals} {removals === 1 ? 'removal' : 'removals'} waiting</span>}
          {status.hasError && <span className="inline-flex items-center gap-1 font-extrabold text-ink"><AlertCircle className="h-4 w-4" aria-hidden="true" /> Check photo sharing</span>}
        </> : <span>Photo sharing not reported yet</span>}
      </div>
    </li>
  );
}

/** Compact team × clue matrix. Scrolls sideways on phones with the team column pinned. */
function ClueGrid({ rows, clues, choice }: { choice: boolean; rows: TeamRow[]; clues: Array<{ id: string; number: number; title: string }> }) {
  return (
    <div className="mt-2 rounded-2xl border-2 border-ink bg-white">
      <div className="relative max-w-full overflow-x-auto overscroll-x-contain rounded-2xl">
        <table className="w-max min-w-full border-collapse text-sm">
          <caption className="px-3 pb-1 pt-2.5 text-left text-xs font-semibold text-ink/65">
            <span className="mr-3 inline-flex items-center gap-1"><Cell state="done" /> {choice ? 'Category' : 'Clue'} done</span>
            <span className="mr-3 inline-flex items-center gap-1"><Cell state="photo" /> Photo sent</span>
            <span className="inline-flex items-center gap-1"><Cell state="unknown" /> No progress yet</span>
          </caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-[1] bg-white px-3 py-1.5 text-left text-xs font-extrabold uppercase tracking-wide text-ink/60">Team</th>
              {clues.map(clue => (
                <th key={clue.id} scope="col" className="min-w-[2.25rem] px-0.5 py-1.5 text-center font-display text-sm" title={clue.title}>
                  {choice ? <span className="block w-24 whitespace-normal px-1 text-xs">{clue.title}</span> : <>
                    <span aria-hidden="true">{clue.number}</span>
                    <span className="sr-only">Clue {clue.number}: {clue.title}</span>
                  </>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.team.id} className="border-t-2 border-ink/10">
                <th scope="row" className="sticky left-0 z-[1] max-w-[9rem] truncate bg-white px-3 py-1.5 text-left font-extrabold" title={row.team.name}>
                  {row.team.name}
                </th>
                {clues.map(clue => {
                  const done = row.done?.has(clue.id) ?? false;
                  const photo = row.photoClues.has(clue.id);
                  const state = done && photo ? 'both' : done ? 'done' : photo ? 'photo' : row.done ? 'none' : 'unknown';
                  return (
                    <td key={clue.id} className="px-0.5 py-1.5 text-center">
                      <Cell state={state} />
                      <span className="sr-only">{CELL_TEXT[state]}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-ink/20">
              <th scope="row" className="sticky left-0 z-[1] bg-white px-3 py-1.5 text-left text-xs font-extrabold uppercase tracking-wide text-ink/60">Teams done</th>
              {clues.map(clue => {
                const n = rows.filter(row => row.done?.has(clue.id)).length;
                return <td key={clue.id} className="px-0.5 py-1.5 text-center text-xs font-extrabold text-ink/70">{n}</td>;
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

type CellState = 'both' | 'done' | 'photo' | 'none' | 'unknown';
const CELL_TEXT: Record<CellState, string> = {
  both: 'Done, photo sent',
  done: 'Done',
  photo: 'Photo sent; completion not confirmed',
  none: 'Not done',
  unknown: 'No progress reported',
};

function Cell({ state }: { state: CellState }) {
  if (state === 'unknown') return <span aria-hidden="true" className="inline-block h-5 w-5 rounded-md border-2 border-dashed border-ink/25 align-middle" />;
  const done = state === 'done' || state === 'both';
  const photo = state === 'photo' || state === 'both';
  return (
    <span aria-hidden="true" className={`relative inline-flex h-5 w-5 items-center justify-center rounded-md border-2 align-middle ${done ? 'border-ink bg-go' : 'border-ink/25 bg-cream'}`}>
      {done && <svg viewBox="0 0 12 12" className="h-3 w-3"><path d="M2.5 6.2 5 8.6 9.6 3.6" fill="none" stroke="#2E2459" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      {photo && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-ink bg-sky" />}
    </span>
  );
}

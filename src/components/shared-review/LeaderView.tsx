import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { zip } from 'fflate';
import { Copy, Crown, Eye, FolderDown, KeyRound, Loader2, Lock, LockOpen, Pencil, Maximize2, Play, QrCode, RefreshCw, Settings2, Share2, Trash2, X } from 'lucide-react';
import { getPackById } from '@/data/packs';
import { deleteReview, getSavedAccess, openReview, openReviewHome, reviewLink, setReviewClosed, type EventAccess, type ReviewSnapshot } from '@/lib/sharedReview';
import { copyText, describeError, downloadBlob, formatExpiry, loadReviewPhoto, notify, packClues, relativeTime, slug } from './common';
import { CompareClues } from './CompareClues';
import { LeaderDashboard } from './LeaderDashboard';
import { EventSettingsDialog } from './EventSettingsDialog';
import { describeTeamNaming } from './teamNamingText';
import { AutoSendSummary } from './PhotoAutoSendControl';
import { huntGoals, reachedGoals } from '@/lib/huntGoals';
import { DEFAULT_TEAM_NAMING } from '@/lib/teamNaming';
import { Notice, PackBadge, QrImage } from './ui';

interface LeaderViewProps {
  showInvite: boolean;
  onResumeTeam: (access: EventAccess) => void;
  access: EventAccess;
  snapshot: ReviewSnapshot;
  setSnapshot: (snapshot: ReviewSnapshot) => void;
  refresh: () => Promise<void>;
  refreshing: boolean;
  refreshError: string | null;
  updatedAt: number;
}

const POLL_MS = 20_000;

export function LeaderView({ access, showInvite, onResumeTeam, snapshot, setSnapshot, refresh, refreshing, refreshError, updatedAt }: LeaderViewProps) {
  const { event, capacity } = snapshot;
  const freeMiB = capacity ? (capacity.maxBytes - capacity.usedBytes) / (1024 * 1024) : 0;
  const freeSize = freeMiB > 0 && freeMiB < 1 ? 'Under 1' : Math.floor(freeMiB);
  const nearlyFull = capacity && (capacity.usedPhotos >= capacity.maxPhotos * 0.9 || capacity.usedBytes >= capacity.maxBytes * 0.9);
  const pack = getPackById(event.packId);
  const waiting = snapshot.teams.reduce((sum, team) => sum + (team.photoStatus?.queuedUploads ?? 0), 0);
  const hasErrors = snapshot.teams.some(team => team.photoStatus?.hasError);
  const invite: EventAccess | null = snapshot.joinToken ? { eventId: event.id, token: snapshot.joinToken, role: 'join' } : null;
  const joinLink = invite && reviewLink(invite);
  const teamAccess = getSavedAccess(event.id, 'team');
  // The page follows the event: invite teams, watch them play, then present.
  const hasTeams = snapshot.teams.length > 0;
  const goals = huntGoals(pack);
  const allFinished = hasTeams && snapshot.teams.every(team => reachedGoals(goals, team.progress?.completedChallengeIds ?? []).size >= goals.length);
  const readyToPresent = allFinished && (snapshot.photos.length > 0 || pack.playMode === 'choice');
  const [previewing, setPreviewing] = useState(false);
  const [presenting, setPresenting] = useState(false);
  // Stays as the leader left it: a team joining must not fold the code away while others are scanning.
  const [inviteOpen, setInviteOpen] = useState(!hasTeams);
  const full = snapshot.teams.length >= event.maxTeams;
  const canJoin = invite && !event.closed && !full;
  const [bigQr, setBigQr] = useState(showInvite);
  const playButton = (teamAccess || canJoin) && (
    <button type="button" onClick={() => {
      if (teamAccess) onResumeTeam(teamAccess);
      else if (invite) openReview(invite);
    }} className={`btn-3d ${bigQr || (hasTeams && !readyToPresent) ? 'btn-go' : 'btn-white'} mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-5 font-display text-lg tracking-wide text-ink`}>
      <Play className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
      {teamAccess ? 'Resume my hunt' : 'Play as a team'}
    </button>
  );
  // Until a team joins, the invite code comes first and this waits below it.
  const playArea = !bigQr && playButton && <div className="text-center">
    {playButton}
    <p className="mt-2 text-sm font-semibold text-ink/75">Switch back anytime from Menu → Leader dashboard.</p>
  </div>;
  const inviteHelp = event.closed ? 'Uploads are closed, so new teams can’t join.'
    : full ? 'All team spots are taken.' : 'Scan once per team. Use the same phone for the whole hunt.';
  const leaderLink = reviewLink(access);
  useEffect(() => {
    // Opening the invite is a one-time action in the creation wizard.
    if (showInvite) history.replaceState(history.state, '', leaderLink);
  }, [showInvite, leaderLink]);
  const [toggling, setToggling] = useState(false);
  const [zipState, setZipState] = useState<{ done: number; total: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [editing, setEditing] = useState(false);
  // The dialog mounts without a Radix trigger, so return focus to whichever button opened it.
  const editTrigger = useRef<HTMLElement | null>(null);
  const openEditor = (e: MouseEvent<HTMLElement>) => { editTrigger.current = e.currentTarget; setEditing(true); };
  const closeEditor = () => { setEditing(false); window.setTimeout(() => editTrigger.current?.focus(), 0); };

  // Modest polling, only while the page is visible.
  useEffect(() => {
    let polling = false;
    const tick = async () => {
      if (polling || document.visibilityState !== 'visible') return;
      polling = true;
      try { await refresh(); } finally { polling = false; }
    };
    const timer = window.setInterval(tick, bigQr ? 5_000 : POLL_MS);
    const clock = window.setInterval(() => setNow(Date.now()), 5_000);
    const onVisible = () => { void tick(); };
    window.addEventListener('online', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      clearInterval(clock);
      window.removeEventListener('online', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh, bigQr]);

  const jumpTo = (id: string) => {
    const heading = document.getElementById(id);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  };

  const toggleClosed = async () => {
    setToggling(true);
    try {
      setSnapshot(await setReviewClosed(access, !event.closed));
      notify.success(event.closed ? 'Uploads reopened' : 'Uploads closed. You can still review everything.');
    } catch (error) { notify.error(describeError(error)); }
    finally { setToggling(false); }
  };

  const share = async () => {
    if (!joinLink) return;
    if (navigator.share) {
      try { await navigator.share({ title: event.title, text: `Join “${event.title}” and share your ${pack.title} photos`, url: joinLink }); return; }
      catch (error) { if ((error as Error).name === 'AbortError') return; }
    }
    void copyText(joinLink, 'Invite link');
  };

  const downloadAll = async () => {
    if (zipState || !snapshot.photos.length) return;
    const order = new Map(packClues(pack.id).map((clue, i) => [clue.challenge.id, i]));
    const teamName = new Map(snapshot.teams.map(team => [team.id, team.name]));
    const photos = [...snapshot.photos].sort((a, b) => (order.get(a.challengeId) ?? 99) - (order.get(b.challengeId) ?? 99) || a.capturedAt - b.capturedAt);
    setZipState({ done: 0, total: photos.length });
    try {
      const files: Record<string, Uint8Array> = {};
      const used = new Set<string>();
      for (const [i, photo] of photos.entries()) {
        const blob = await loadReviewPhoto(access, photo.id);
        const folder = `${String(photo.challengeNumber).padStart(2, '0')}-${slug(photo.challengeTitle)}`;
        const base = `${folder}/${slug(teamName.get(photo.teamId) ?? photo.teamName ?? 'team')}${photo.pathId ? `-path-${photo.pathId.toLowerCase()}` : ''}`;
        let name = base;
        let n = 2;
        while (used.has(name)) name = `${base}-${n++}`;
        used.add(name);
        files[`${name}.jpg`] = new Uint8Array(await blob.arrayBuffer());
        setZipState({ done: i + 1, total: photos.length });
      }
      const archive = await new Promise<Uint8Array>((resolve, reject) => zip(files, { level: 0 }, (err, out) => err ? reject(err) : resolve(out)));
      downloadBlob(new Blob([new Uint8Array(archive)], { type: 'application/zip' }), `${slug(event.title)}-photos.zip`);
    } catch (error) {
      notify.error(describeError(error));
    } finally {
      setZipState(null);
    }
  };

  return (
    <div className={hasTeams || previewing ? 'grid gap-6 lg:grid-cols-[minmax(300px,360px)_minmax(0,1fr)] lg:items-start' : 'mx-auto max-w-xl'}>
      <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-4">
        {/* Event */}
        <div className="sticker-card overflow-hidden">
          <div className="border-b-2 border-ink p-4" style={{ backgroundColor: pack.library.soft }}>
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink/70">
                <Crown className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> Leader view
              </p>
              <button
                type="button"
                onClick={openEditor}
                className="btn-3d btn-white inline-flex min-h-10 flex-shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-extrabold text-ink"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> Edit event
              </button>
            </div>
            <h1 className="mt-1 break-words font-display text-3xl leading-tight">{event.title}</h1>
            <div className="mt-2 flex items-center gap-2">
              <PackBadge pack={pack} size="sm" />
              <div className="min-w-0 text-sm font-semibold">
                <p className="font-extrabold">{pack.title}</p>
                <p className="text-ink/70">{snapshot.photos.length ? 'Save shared photos before this event ends' : 'Ends'} {formatExpiry(event.expiresAt)}.</p>
                {snapshot.photos.length > 0 && <button type="button" onClick={() => void downloadAll()} disabled={Boolean(zipState)} className="btn-3d btn-white mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-4 text-sm font-extrabold text-ink">
                  {zipState ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={3} aria-hidden="true" /> : <FolderDown className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />}
                  {zipState ? `Preparing ${zipState.done} of ${zipState.total}…` : `Download ZIP (${snapshot.photos.length})`}
                </button>}
              </div>
            </div>
            {readyToPresent && <div className="mt-4 text-center">
              <p className="font-display text-xl">Every team is done!</p>
              <button type="button" onClick={() => setPresenting(true)} className="btn-3d btn-go mt-2 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-5 font-display text-xl text-ink">
                <Maximize2 className="h-5 w-5" strokeWidth={3} aria-hidden="true" /> {pack.playMode === 'choice' ? 'Present team stories' : 'Present photos'}
              </button>
            </div>}
            {hasTeams && playArea}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded-full border-2 border-ink px-2 py-0.5 text-xs font-extrabold ${event.closed ? 'bg-coral-soft' : 'bg-go-soft'}`}>
                {event.closed ? <Lock className="h-3 w-3" strokeWidth={3} aria-hidden="true" /> : <LockOpen className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
                {event.closed ? 'Uploads closed' : hasTeams ? 'Open for uploads' : 'Waiting for teams'}
              </span>
              {event.closed && <button type="button" onClick={() => void toggleClosed()} disabled={toggling}
                className="btn-3d btn-white inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-extrabold">
                <LockOpen className="h-4 w-4" aria-hidden="true" /> Reopen uploads
              </button>}
            </div>
            <button type="button" onClick={() => void refresh()} disabled={refreshing} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-xs font-extrabold text-ink/70 hover:text-ink">
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} strokeWidth={3} aria-hidden="true" />
              {refreshing ? 'Refreshing…' : `Updated ${relativeTime(updatedAt, now)}`}
            </button>
          </div>
          {(waiting > 0 || hasErrors) && (
            <button type="button" onClick={() => jumpTo('sr-progress')} className="block min-h-11 w-full border-t-2 border-ink/10 bg-sun-soft px-3 py-2 text-left text-sm font-bold">
              {waiting ? `${waiting} ${waiting === 1 ? 'photo' : 'photos'} waiting at last report. ` : 'A team reported a sharing issue. '}
              {event.closed && waiting ? 'Reopen uploads to receive them.' : 'Check team progress ↓'}
            </button>
          )}
          {nearlyFull && <p className="border-t-2 border-ink/10 bg-sun-soft px-3 py-2 text-sm font-bold">{capacity.usedPhotos >= capacity.maxPhotos || capacity.usedBytes >= capacity.maxBytes ? 'This event is full.' : 'This event is nearly full.'} Download the ZIP, then remove any shared photos you have saved to make room.</p>}
          {hasTeams && <div className="grid grid-cols-2 divide-x-2 divide-ink/10 border-t-2 border-ink/10 bg-go-soft lg:hidden">
            <button type="button" onClick={() => jumpTo('sr-progress')} className="min-h-12 px-3 font-extrabold text-ink">Team progress ↓</button>
            <button type="button" onClick={() => jumpTo('sr-compare')} className="min-h-12 px-3 font-extrabold text-ink">{pack.playMode === 'choice' ? 'Team stories ↓' : 'Compare photos ↓'}</button>
          </div>}
        </div>
        {refreshError && <Notice tone="offline">{refreshError}</Notice>}

        {/* Invite */}
        <details open={inviteOpen} onToggle={e => setInviteOpen(e.currentTarget.open)} className="sr-details sticker-card overflow-hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2">
            <h2 className="font-display text-2xl">{hasTeams ? 'Invite another team' : 'Invite teams'}</h2>
          </summary>
          <div className="px-4 pb-4">
          {joinLink ? (
            <>
              <button type="button" onClick={() => setBigQr(true)} className={`relative mt-1 block w-full rounded-2xl border-2 border-ink bg-cream p-3 ${event.closed ? 'opacity-40' : ''}`} aria-label="Show invite QR code full screen">
                <QrImage value={joinLink} label={`QR code to join ${event.title}`} className="mx-auto aspect-square w-full max-w-[240px]" />
              </button>
              <p className="mt-2 text-center text-sm font-semibold text-ink/70">
                {inviteHelp}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => void share()} className="btn-3d btn-sun inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl px-3 text-sm font-extrabold text-ink">
                  <Share2 className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Share invite
                </button>
                <button type="button" onClick={() => void copyText(joinLink, 'Invite link')} className="btn-3d btn-white inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl px-3 text-sm font-extrabold text-ink">
                  <Copy className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Copy link
                </button>
              </div>
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-bold text-ink/70">View invite link</summary>
                <input aria-label="Team invite link" readOnly value={joinLink} onFocus={e => e.currentTarget.select()} className="mt-2 min-h-11 w-full rounded-xl border-2 border-ink bg-cream px-3 text-sm" />
              </details>
              <button type="button" onClick={() => setBigQr(true)} className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full text-sm font-extrabold text-ink/70 hover:text-ink">
                <QrCode className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Show big QR for the room
              </button>
            </>
          ) : (
            <p className="mt-2 text-sm font-semibold text-ink/70">The invite link isn’t available. Refresh to try again.</p>
          )}
          </div>
        </details>

        {/* Leader tools */}
        <details className="sr-details flat-card overflow-hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 font-display text-xl">
            <Settings2 className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" /> Leader tools
          </summary>
          <div className="flex flex-col gap-4 border-t-2 border-ink/10 p-4">
            <div>
              <h3 className="flex items-center gap-1.5 font-extrabold"><Pencil className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Event settings</h3>
              <p className="mt-1 text-sm font-semibold text-ink/70">{describeTeamNaming(event.teamNaming ?? DEFAULT_TEAM_NAMING, pack)}. New rules apply to teams that join afterwards.</p><p className="mt-1 text-sm font-semibold text-ink/70">Photos: <AutoSendSummary on={event.autoUploadDefault ?? false} />.</p>
              <button type="button" onClick={openEditor} className="btn-3d btn-white mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-4 text-sm font-extrabold text-ink">
                <Pencil className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Edit name & team names
              </button>
            </div>
            <div>
              <h3 className="flex items-center gap-1.5 font-extrabold"><KeyRound className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Leader link</h3>
              <p className="mt-1 text-sm font-semibold text-ink/70">Open this view on a laptop or another phone. <strong className="text-ink">Keep it private:</strong> anyone with it can see every photo and delete the event.</p>
              <button type="button" onClick={() => void copyText(leaderLink, 'Leader link')} className="btn-3d btn-white mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-4 text-sm font-extrabold text-ink">
                <Copy className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Copy leader link
              </button>
              <input aria-label="Private leader link" readOnly value={leaderLink} onFocus={e => e.currentTarget.select()} className="mt-2 min-h-11 w-full rounded-xl border-2 border-ink bg-cream px-3 text-sm" />
            </div>
            {!event.closed && <div>
              <h3 className="font-extrabold">Uploads</h3>
              <p className="mt-1 text-sm font-semibold text-ink/70">Closing pauses uploads and stops new teams joining. Check for waiting photos first. You can present while uploads stay open.</p>
              <button type="button" onClick={() => void toggleClosed()} disabled={toggling} className="btn-3d btn-white mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-4 text-sm font-extrabold text-ink">
                {toggling ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={3} aria-hidden="true" /> : <Lock className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />}
                Close uploads
              </button>
            </div>}
            {capacity && <div>
              <h3 className="font-extrabold">Event storage</h3>
              <p className="mt-1 text-sm font-semibold text-ink/70">{freeSize} MiB free of {capacity.maxBytes / (1024 * 1024)}. Room for {capacity.maxPhotos - capacity.usedPhotos} more photos.</p>
              <progress className="mt-1 block h-2 w-full accent-ink" aria-label="Event storage used" max={capacity.maxBytes} value={capacity.usedBytes} />
            </div>}
            <DeleteEvent access={access} title={event.title} photoCount={snapshot.photos.length} teamCount={snapshot.teams.length} />
          </div>
        </details>
        {!hasTeams && playArea}
        {!hasTeams && !previewing && pack.playMode !== 'choice' && <button type="button" onClick={() => setPreviewing(true)} className="mx-auto inline-flex min-h-11 items-center gap-2 px-3 font-extrabold underline underline-offset-4">
          <Eye className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Preview the clues
        </button>}
      </aside>

      {(hasTeams || previewing) && <div className="flex min-w-0 flex-col gap-8">
        {hasTeams && <LeaderDashboard snapshot={snapshot} pack={pack} now={now} />}
        <CompareClues access={access} snapshot={snapshot} pack={pack} presenting={presenting} setPresenting={setPresenting} onPhotoDeleted={() => void refresh()} />
      </div>}

      {editing && (
        <EventSettingsDialog
          access={access}
          event={event}
          pack={pack}
          onClose={closeEditor}
          onSaved={setSnapshot}
          refresh={refresh}
        />
      )}
      {bigQr && joinLink && <BigQr inviteHelp={inviteHelp} playButton={playButton} count={snapshot.teams.length} stale={Boolean(refreshError)} closed={event.closed} link={joinLink} title={event.title} gameTitle={pack.title} onClose={() => { setBigQr(false); if (hasTeams) setInviteOpen(false); }} />}
    </div>
  );
}

function BigQr({ inviteHelp, playButton, count, stale, closed, link, title, gameTitle, onClose }: { inviteHelp: string; playButton: ReactNode; count: number; stale: boolean; closed: boolean; link: string; title: string; gameTitle: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={dialogRef} aria-label="Invite QR code" onCancel={e => { e.preventDefault(); onClose(); }}
      className="sr-invite-dialog paper-dots fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col items-center gap-2 border-0 p-4 text-center text-ink open:flex sm:gap-4">
      <div className="grid w-full grid-cols-[2.75rem_1fr_2.75rem] items-center">
        <p className="col-start-2 text-sm font-extrabold uppercase tracking-wider text-ink/65">Scan to join · {gameTitle}</p>
        <button type="button" onClick={onClose} autoFocus aria-label="Close QR code" className="btn-3d btn-white flex h-11 w-11 items-center justify-center rounded-full text-ink">
          <X className="h-5 w-5" strokeWidth={3} />
        </button>
      </div>
      <h2 className="line-clamp-2 max-w-full break-words font-display text-3xl leading-tight sm:text-5xl">{title}</h2>
      <div className="sr-invite-code flex min-h-0 w-full flex-1 items-center justify-center [container-type:size]">
        <div className="sticker-card p-3">
          <QrImage value={link} label={`QR code to join ${title}`} className="aspect-square w-[min(78vw,62dvh,calc(100cqh-2rem))]" />
        </div>
      </div>
      <div className="text-center">
        <p role="status" className={`inline-block rounded-full border-2 border-ink px-4 py-1 font-display text-lg ${closed || stale ? 'bg-sun-soft' : 'bg-go-soft'}`}>
          {count} {count === 1 ? 'team' : 'teams'} joined{stale ? ' · Update failed' : ''}
        </p>
        <p className="mt-2 text-sm font-bold text-ink/80">{inviteHelp}</p>
        {playButton}
      </div>
    </dialog>
  );
}

function DeleteEvent({ access, title, photoCount, teamCount }: { access: EventAccess; title: string; photoCount: number; teamCount: number }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteReview(access);
      notify.success(`Deleted “${title}”`);
      openReviewHome();
    } catch (err) {
      setError(describeError(err));
      setBusy(false);
    }
  };
  return (
    <AlertDialog.Root open={open} onOpenChange={next => { if (!busy) { setOpen(next); setError(null); } }}>
      <div>
        <h3 className="font-extrabold">Delete event</h3>
        <p className="mt-1 text-sm font-semibold text-ink/70">Removes the event and every shared photo from the server. Photos stay on each team’s phone.</p>
        <AlertDialog.Trigger className="btn-3d btn-coral mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-4 text-sm font-extrabold text-ink">
          <Trash2 className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Delete event…
        </AlertDialog.Trigger>
      </div>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[75] bg-ink/70" />
        <div className="pointer-events-none fixed inset-0 z-[76] flex items-center justify-center p-4">
          <AlertDialog.Content
            onEscapeKeyDown={e => { if (busy) e.preventDefault(); }}
            className="sticker-card animate-pop-in pointer-events-auto w-full max-w-md p-5 text-ink sm:p-6"
          >
            <AlertDialog.Title className="font-display text-2xl leading-tight">Delete “{title}”?</AlertDialog.Title>
            <AlertDialog.Description asChild>
              <div className="mt-2 space-y-2 text-sm font-bold leading-snug">
                <p>This permanently removes the event, its {teamCount} {teamCount === 1 ? 'team' : 'teams'} and all {photoCount} shared {photoCount === 1 ? 'photo' : 'photos'} from the server, for everyone. It can’t be undone.</p>
                <p className="text-ink/70">Every team’s photos stay on their own phones. The invite and leader links will stop working. Download the ZIP first if you want a copy.</p>
              </div>
            </AlertDialog.Description>
            {error && <div className="mt-3"><Notice tone="error">{error}</Notice></div>}
            <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
              <button type="button" disabled={busy} onClick={() => void remove()} className="btn-3d btn-coral inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl px-4 font-display text-lg tracking-wide text-ink">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" strokeWidth={3} aria-hidden="true" /> : <Trash2 className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" />}
                {busy ? 'Deleting…' : 'Delete for everyone'}
              </button>
              <AlertDialog.Cancel disabled={busy} className="btn-3d btn-white min-h-12 flex-1 rounded-2xl px-4 font-extrabold text-ink">Cancel</AlertDialog.Cancel>
            </div>
          </AlertDialog.Content>
        </div>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

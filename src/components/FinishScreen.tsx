import { useCallback, useEffect, useRef, useState } from 'react';
import { getPhotoSummaries, type PhotoSummary } from '@/lib/photoStorage';
import type { Challenge } from '@/types';
import type { EventHunt } from '@/lib/eventHunt';
import { fetchReview } from '@/lib/sharedReview';
import { usePhotoAutoSend } from '@/hooks/usePhotoAutoSend';
import { getPackById } from '@/data/packs';
import { PhotoGallery } from './PhotoGallery';
import { LocalPhotoImage } from './LocalPhotoImage';
import { SaveAllPhotos } from './SaveAllPhotos';
import { StickerArt } from './StickerArt';
import { ConfettiBurst } from './ConfettiBurst';
import { RotateCcw, Users } from 'lucide-react';

/** Two rows of three: enough to celebrate without pushing the discussion off the screen. */
const PREVIEW_PHOTOS = 6;

/** Speaks up only when the team still has something to do about its photos. */
function PhotosToSend({ hunt, photos, onOpenEvent }: { hunt: EventHunt; photos: PhotoSummary[]; onOpenEvent: () => void }) {
  const { ready, enabled, pending, error } = usePhotoAutoSend(hunt);
  // Manual uploads leave the originals on the phone. Compare IDs with the
  // team's server copies before asking anyone to send them again.
  const [sent, setSent] = useState<Set<string> | null>(null);
  const checkManual = ready && !enabled && !error && photos.length > 0;
  useEffect(() => {
    if (!checkManual) return;
    let cancelled = false;
    fetchReview(hunt.access).then(snapshot => {
      if (cancelled) return;
      setSent(new Set(snapshot.photos.filter(photo => photo.teamId === hunt.team.id).map(photo => photo.localPhotoId)));
    }).catch(() => {
      // Back to event remains available if we cannot verify delivery.
      if (!cancelled) setSent(null);
    });
    return () => { cancelled = true; };
  }, [checkManual, hunt.access, hunt.team.id, photos]);
  const unsent = sent && photos.some(photo => !sent.has(photo.id));
  if (!error && (!ready || (enabled ? !pending : !unsent))) return null;
  const choosing = !error && !enabled;
  return (
    <div className="mt-4 rounded-2xl border-2 border-ink bg-sky-soft p-4 text-center">
      <p className="font-bold">{error ? 'Some photos may not have reached your leader.'
        : choosing ? 'Pick your favorites to share with your leader.'
          : 'Still sending to your leader. Keep this screen open and online.'}</p>
      {(error || choosing) && <button onClick={onOpenEvent} className="btn-3d btn-sky mt-3 min-h-12 rounded-2xl px-4 font-extrabold text-ink">{error ? 'Check photos' : 'Choose photos to send'}</button>}
    </div>
  );
}

interface FinishScreenProps {
  /** Set for a team in an event; absent for a hunt on this device only. */
  eventHunt?: EventHunt | null;
  lastClue?: Challenge;
  huntId?: string;
  packId: string;
  total: number;
  onReview: () => void;
  onPhotosChanged: () => Promise<void>;
  galleryOpen: boolean;
  setGalleryOpen: (open: boolean) => void;
  /** Opens the per-game Start over dialog (secondary action). */
  onReset?: () => void;
  /** Optional team name, named in the congratulations. */
  teamName?: string;
  /** Opens shared review for this game (compare with other teams). */
  onShareWithEvent?: () => void;
}

export function FinishScreen({ eventHunt, lastClue, packId, huntId, total, onReview, onPhotosChanged, galleryOpen, setGalleryOpen, onReset, teamName, onShareWithEvent }: FinishScreenProps) {
  const team = teamName?.trim();
  const [photos, setPhotos] = useState<PhotoSummary[]>([]);
  const lastPhoto = lastClue && photos.filter(photo => photo.challengeId === lastClue.id)
    .sort((a, b) => b.timestamp - a.timestamp)[0];
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const pack = getPackById(packId);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setPhotos((await getPhotoSummaries(packId, huntId ?? null)).sort((a, b) => a.challengeNumber - b.challengeNumber));
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [packId, huntId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, []);

  return <>
    <section className="paper-dots relative px-4 pb-12 pt-24 text-ink">
      <ConfettiBurst burstKey={1} />
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <StickerArt name="trophy" emoji="🏆" alt="" className="animate-pop-in mx-auto h-24 w-24" />
          <h1 ref={heading} tabIndex={-1} className="mt-2 font-display text-5xl focus:outline-none">Hunt complete!</h1>
          <p className="mt-2 text-lg font-bold">{team ? `${team}, you` : 'You'} finished all {total} clues.</p>
          <p className="text-sm font-semibold text-ink/70">{pack.title}</p>
        </div>

        {eventHunt && onShareWithEvent && <PhotosToSend hunt={eventHunt} photos={photos} onOpenEvent={onShareWithEvent} />}

        <h2 className="mt-6 text-center font-display text-2xl">Your team’s photos {loading ? '' : `(${photos.length})`}</h2>
        {loading ? <p role="status" className="py-8 text-center">Loading your photos…</p>
          : error ? <div role="alert" className="py-8 text-center">Could not load your photos. <button onClick={() => void load()} className="min-h-11 px-3 font-bold underline">Retry</button></div>
          : photos.length ? <>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:gap-3">
              {photos.slice(0, PREVIEW_PHOTOS).map(photo => <button key={photo.id} onClick={() => setGalleryOpen(true)} className="w-[calc((100%-1rem)/3)] overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-sticker-sm sm:w-40" aria-label={`View photo for ${photo.challengeTitle}`}>
                <LocalPhotoImage photoId={photo.id} alt={photo.challengeTitle} loading="lazy" className="aspect-square w-full object-cover" />
              </button>)}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button onClick={() => setGalleryOpen(true)} className="btn-3d btn-white min-h-11 rounded-full px-5 font-bold text-ink">{photos.length > PREVIEW_PHOTOS ? `See all ${photos.length} photos` : 'Open photo gallery'}</button>
              <SaveAllPhotos photos={photos} packId={packId} />
            </div>
            <p className="mx-auto mt-2 max-w-md text-center text-sm font-semibold text-ink/70">Save them to keep a copy. Clearing this browser’s storage can erase photos.</p>
          </> : <p className="mt-3 rounded-2xl border-2 border-dashed border-ink/30 p-4 text-center font-semibold">You completed the hunt without photos. You can still revisit a clue and capture a favorite discovery.</p>}

        <div className="flat-card mt-6 bg-sun-soft p-5">
          <h2 className="font-display text-2xl">Talk about it together</h2>
          <p className="mt-2 text-lg font-semibold leading-snug">{pack.discussionPrompt ?? 'Choose a favorite photo. What does it teach you about God, and how could you put that lesson into practice this week?'}</p>
        </div>

        {lastClue && (
          <section aria-label="Last discovery" className="flat-card mt-4 bg-cream p-5">
            <p className="text-sm font-extrabold text-ink/70">Your last clue</p>
            <h2 className="mt-1 font-display text-xl">{lastClue.title}</h2>
            {lastClue.scriptureClue && <blockquote className="mt-2 font-semibold italic">“{lastClue.scriptureClue.excerpt}”</blockquote>}
            {lastPhoto && <LocalPhotoImage photoId={lastPhoto.id} alt={`Your find for ${lastClue.title}`} className="mt-3 max-h-48 w-full rounded-xl bg-paper object-contain" />}
            <p className="mt-2 font-semibold">{lastClue.gospelConnection}</p>
            {lastClue.scripture && <p className="mt-2 text-sm font-bold text-ink/75">{lastClue.scripture}</p>}
          </section>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={onReview} className="btn-3d btn-white min-h-12 rounded-full px-6 font-bold text-ink">Review clues & connections</button>
          {eventHunt && onShareWithEvent && <button onClick={onShareWithEvent} className="btn-3d btn-white min-h-12 rounded-full px-6 font-bold text-ink">Back to event</button>}
        </div>
        {!huntId && onShareWithEvent && <div className="sticker-card mt-8 flex flex-col items-start gap-3 bg-sky-soft p-5 sm:flex-row sm:items-center">
          <span aria-hidden="true" className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-sky shadow-sticker-sm"><Users className="h-6 w-6" strokeWidth={2.5} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl">Compare with other teams</h2>
            <p className="text-sm font-semibold text-ink/75">Open the event to check which photos reached your leader and choose any others to send.</p>
          </div>
          <button onClick={onShareWithEvent} className="btn-3d btn-sky inline-flex min-h-12 flex-shrink-0 items-center gap-2 rounded-full px-5 font-extrabold text-ink">Share with an event</button>
        </div>}
        {onReset && <div className="mt-10 border-t-2 border-dashed border-ink/20 pt-6 text-center">
          <p className="text-sm font-semibold text-ink/70">Playing again with a new group? Save your photos first.</p>
          <button onClick={onReset} aria-label={`Start over ${pack.title}`} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink/50 bg-cream px-5 py-2 text-sm font-extrabold text-ink/80 transition-colors hover:border-ink hover:bg-coral-soft hover:text-ink">
            <RotateCcw className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" /> Start over
          </button>
        </div>}
      </div>
    </section>
    <PhotoGallery isOpen={galleryOpen} onClose={() => setGalleryOpen(false)} packId={packId} huntId={huntId}
      onPhotoDeleted={() => { void load(); void onPhotosChanged(); }} />
  </>;
}

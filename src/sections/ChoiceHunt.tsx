import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Heart, Images, Sparkles } from 'lucide-react';
import { HuntMenu } from '@/components/HuntMenu';
import { PhotoCapture } from '@/components/PhotoCapture';
import { PhotoGallery } from '@/components/PhotoGallery';
import { LocalPhotoImage } from '@/components/LocalPhotoImage';
import { SaveAllPhotos } from '@/components/SaveAllPhotos';
import { ConfettiBurst } from '@/components/ConfettiBurst';
import { usePersistedState } from '@/hooks/usePersistedState';
import { getPhotoSummaries, type PhotoSummary } from '@/lib/photoStorage';
import { huntGoals, reachedGoals } from '@/lib/huntGoals';
import type { EventHunt } from '@/lib/eventHunt';
import type { GamePack } from '@/types';

interface Props {
  pack: GamePack;
  huntId?: string;
  teamName: string;
  eventHunt: EventHunt | null;
  onHome: () => void;
  onEditTeam: () => void;
  onReset: (trigger: HTMLButtonElement | null) => void;
  onEvent: () => void;
  onCompletedChange: (ids: string[]) => void;
}

type View = { categoryId?: string; activityId?: string; memories?: boolean };
const action = 'btn-3d flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-3 py-3 font-display text-lg text-ink';

// Each light represents one category, regardless of the number of activities chosen.
function Lights({ pack, done }: { pack: GamePack; done: Set<string> }) {
  return <svg viewBox="0 0 320 57" className="mx-auto w-full max-w-sm" aria-hidden="true">
    <path d="M-4 2 Q160 44 324 2" fill="none" stroke="#FFF5DB" strokeWidth="2.5" />
    {pack.categories.map((cat, i) => {
      const t = (i + .5) / pack.categories.length;
      const lit = done.has(cat.id);
      return <g key={cat.id} transform={`translate(${320*t} ${2+84*t*(1-t)}) rotate(${(t-.5)*35})`}>
        {lit && <circle cy="17" r="19" fill={cat.color} opacity=".24" />}
        <path d="M-5 0h10v8h-10z" fill="#FFF5DB" />
        <path d="M0 30C-6 30-10 22-10 16Q-10 6 0 6T10 16C10 22 6 30 0 30Z" fill={lit ? cat.color : '#554F7A'} stroke={lit ? cat.color : '#FFF5DB'} strokeWidth="2" />
        {lit ? <path d="m-5 17 3 3 7-7" stroke="#2E2459" fill="none" strokeWidth="2.6" strokeLinecap="round"/> : <path d="M-5 16q0-4 3-5" stroke="white" fill="none" strokeWidth="2" strokeLinecap="round"/>}
      </g>;
    })}
  </svg>;
}

export function ChoiceHunt({ pack, teamName, huntId, eventHunt, onHome, onEditTeam, onReset, onEvent, onCompletedChange }: Props) {
  const scope = huntId ?? pack.id;
  const [completed, setCompleted] = usePersistedState<Set<string>>(`completedChallenges:${scope}`, new Set());
  const [view, saveView] = usePersistedState<View>(`choiceView:${scope}`, {});
  const [photos, setPhotos] = useState<PhotoSummary[]>([]);
  const [gallery, setGallery] = useState(false);
  const [burst, setBurst] = useState(0);
  const setView = (next: View) => {
    setBurst(0);
    saveView(next);
  };
  const menu = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const photoRequest = useRef(0);
  const refreshPhotos = useCallback(async () => {
    const request = ++photoRequest.current;
    const next = await getPhotoSummaries(pack.id, huntId ?? null);
    if (request === photoRequest.current) setPhotos(next);
  }, [huntId, pack.id]);
  useEffect(() => {
    const request = ++photoRequest.current;
    void getPhotoSummaries(pack.id, huntId ?? null).then(next => {
      if (request === photoRequest.current) setPhotos(next);
    }).catch(() => {});
  }, [huntId, pack.id]);
  useEffect(() => { onCompletedChange([...completed]); }, [completed, onCompletedChange]);
  const done = reachedGoals(huntGoals(pack), completed);
  const allDone = done.size === pack.categories.length;
  const category = pack.categories.find(c => c.id === view.categoryId);
  const activity = category?.challenges.find(c => c.id === view.activityId);
  const theme = category && pack.categoryTheme[category.id];
  const chosen = activity && completed.has(activity.id);
  const shots = photos.filter(p => p.challengeId === activity?.id);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [view]);

  const complete = (id: string) => {
    if (!completed.has(id)) setBurst(n => n + 1);
    setCompleted(prev => new Set(prev).add(id));
  };
  const undo = (id: string) => setCompleted(prev => {
    const next = new Set(prev);
    next.delete(id);
    return next;
  });
  const board = () => setView({});
  const showMemories = () => setView({ memories: true });
  const revisit = (categoryId: string, activityId: string) => setView({ categoryId, activityId });
  const title = view.memories ? 'Our memories' : activity?.title ?? category?.title ?? pack.title;

  return <main className="paper-dots min-h-[100svh] px-3 pb-16 pt-[max(12px,env(safe-area-inset-top))] text-ink" style={{ backgroundColor: theme?.soft }}>
    <div className="mx-auto max-w-xl">
      <header className="mb-4 flex items-center justify-between gap-2">
        {category || view.memories
          ? <button className="btn-3d btn-white flex min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-extrabold"
              onClick={() => activity && category ? setView({ categoryId: category.id }) : board()}>
              <ArrowLeft size={17} /> {activity ? 'Back to ideas' : 'All categories'}
            </button>
          : <span className="truncate px-1 font-extrabold">{teamName || 'Our team'}</span>}
        <HuntMenu triggerRef={menu} choice finished={!!view.memories} photoCount={photos.length}
          onGallery={() => setGallery(true)} onHome={onHome} eventHunt={eventHunt} onEvent={onEvent}
          onEditTeam={eventHunt ? undefined : onEditTeam} onStartOver={() => onReset(menu.current)} />
      </header>

      {view.memories ? <>
        <div className="sticker-card bg-sun-soft p-5 text-center">
          <Heart className="mx-auto mb-2 fill-coral" size={32} />
          <h1 tabIndex={-1} ref={heading} className="font-display text-3xl outline-none">{title}</h1>
          <p className="mt-2 font-semibold">{pack.discussionPrompt}</p>
        </div>
        <div className="my-5 grid gap-3">
          {pack.categories.map(cat => {
            const picks = cat.challenges.filter(c => completed.has(c.id));
            return picks.length > 0 && <section key={cat.id} className="flat-card p-3">
              <h2 className="font-display text-xl">{cat.icon} {cat.title}</h2>
              {picks.map(c => {
                const photo = photos.find(p => p.challengeId === c.id);
                return <button key={c.id} onClick={() => revisit(cat.id, c.id)} className="mt-2 flex min-h-11 w-full items-center gap-3 rounded-xl p-2 text-left font-extrabold" style={{ backgroundColor: pack.categoryTheme[cat.id].soft }}>
                  {photo ? <LocalPhotoImage photoId={photo.id} className="h-12 w-12 rounded-lg object-cover" /> : <Check size={19} />}
                  <span className="flex-1">{c.title}</span><ChevronRight size={18}/>
                </button>;
              })}
            </section>;
          })}
        </div>
        <button className={action + ' btn-go'} onClick={board}>Keep exploring</button>
        {photos.length > 0 && <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button className="btn-3d btn-white flex min-h-11 items-center gap-2 rounded-full px-4 font-bold" onClick={() => setGallery(true)}><Images size={18}/> Our photos</button>
          <SaveAllPhotos packId={pack.id} photos={photos}/>
        </div>}
        <button className="mt-4 min-h-12 w-full font-extrabold underline" onClick={eventHunt ? onEvent : onHome}>{eventHunt ? 'Back to event' : 'Back to home'}</button>
      </> : category && theme ? <>
        <div className="mb-4 text-center">
          <span aria-hidden="true" className="text-4xl">{category.icon}</span>
          {activity && <p className="mt-2 text-sm font-extrabold">{category.title}</p>}
          <h1 ref={heading} tabIndex={-1} className="mt-1 font-display text-3xl leading-tight outline-none">{title}</h1>
        </div>
        {activity ? <div key={activity.id} className="sticker-card relative p-4 text-center sm:p-6">
          <ConfettiBurst burstKey={burst} />
          <p className="text-lg font-semibold leading-snug">{activity.photoTarget}</p>
          {chosen ? <>
            <div role="status" className="my-4 flex items-center justify-center gap-3">
              <span className="flex items-center gap-1 font-extrabold"><Check size={20} strokeWidth={3}/> We did it!</span>
              <button className="min-h-11 px-2 text-sm font-bold underline" onClick={() => undo(activity.id)}>Undo</button>
            </div>
            <div className="mb-5 rounded-2xl p-4 text-left" style={{ backgroundColor: theme.soft }}>
              <h2 className="font-display text-xl">Talk together</h2>
              <p className="mt-1 font-semibold">{activity.gospelConnection}</p>
              {activity.scripture && <p className="mt-2 text-sm font-bold">{activity.scripture}</p>}
            </div>
            <div className="grid gap-3">
              {allDone && <><p className="font-extrabold">You’ve tried every category!</p><button className={action + ' btn-go'} onClick={showMemories}>Share a memory</button></>}
              <button className={action + (allDone ? ' btn-white' : ' btn-go')} onClick={board}>{allDone ? 'Keep exploring' : 'Choose another category'}</button>
              <button className="min-h-11 font-bold underline" onClick={() => setView({ categoryId: category.id })}>More ideas in this category</button>
            </div>
          </> : <button className={action + ' btn-go mt-5'} onClick={() => complete(activity.id)}><Check size={22} strokeWidth={3}/> We did it</button>}
          {activity.noPhoto ? <p className="mt-4 text-sm font-bold text-ink/70">Keep this moment private. No photo needed.</p> :
          <div className="mt-4 border-t-2 border-dashed border-ink/15 pt-4">
            <p className="mb-3 text-sm font-semibold text-ink/75">{chosen ? 'Photos are optional.' : 'You can also take a photo to finish.'} Ask permission and keep visits, addresses and messages private.</p>
            <PhotoCapture variant="optional" challenge={activity} category={category} teamName={teamName} packId={pack.id} huntId={huntId} onCaptureComplete={complete} onPhotoSaved={refreshPhotos}/>
            {shots.length > 0 && <button className="mx-auto mt-4 flex items-center gap-2 text-sm font-bold" onClick={() => setGallery(true)}>
              <LocalPhotoImage photoId={shots[0].id} className="h-12 w-12 rounded-xl object-cover" /> View photos
            </button>}
          </div>}
        </div> : <>
          <p className="mb-4 text-center font-semibold">{done.has(category.id) ? 'Category complete! Choose another just for fun.' : 'Pick one together. Tap an idea to see how it works.'}</p>
          <div className="grid gap-3">
            {category.challenges.map(c => <button key={c.id} onClick={() => revisit(category.id, c.id)}
              className="btn-3d btn-white flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left">
              <span className="flex-1">
                <span className="block text-[1.05rem] font-extrabold">{c.title}</span>
                {c.preview && <span className="block text-sm font-semibold leading-snug text-ink/75">{c.preview}</span>}
              </span>
              {completed.has(c.id) && <span className="flex items-center gap-1 rounded-full bg-go px-2 py-1 text-xs font-bold"><Check size={14}/>Done</span>}
              <ChevronRight size={19} strokeWidth={3}/>
            </button>)}
          </div>
          {category.challenges.length > 7 && <button className="mt-4 min-h-11 w-full font-extrabold underline" onClick={board}>Return to categories</button>}
        </>}
      </> : <>
        <div className="overflow-hidden rounded-3xl border-2 border-ink bg-ink pb-4 text-center text-white shadow-sticker">
          <Lights pack={pack} done={done}/>
          <h1 ref={heading} tabIndex={-1} className="px-2 font-display text-2xl leading-tight outline-none min-[360px]:text-3xl">{title}</h1>
          <p role="status" className="mt-1 text-sm font-extrabold text-sun">{allDone ? 'Every category explored!' : `${done.size} of ${pack.categories.length} categories explored`}</p>
        </div>
        <p className="mx-auto my-4 max-w-sm text-center font-semibold leading-snug">
          {allDone ? 'Tell a favorite story or keep playing together.' : 'Pick one idea from each category, in any order. Extras are just for fun.'}
        </p>
        {allDone && <button onClick={showMemories} className={action + ' btn-go mb-4'}><Sparkles size={20}/> Share a memory</button>}
        <div className="grid gap-3">
          {pack.categories.map(cat => {
            const covered = done.has(cat.id);
            return <button key={cat.id} onClick={() => setView({ categoryId: cat.id })} className="btn-3d flex min-h-[4.5rem] items-center gap-2 rounded-2xl px-2.5 py-2 min-[360px]:gap-3 min-[360px]:px-3 min-[360px]:py-2.5 text-left text-ink"
              style={{ backgroundColor: pack.categoryTheme[cat.id].soft, '--btn-edge': cat.color } as React.CSSProperties}>
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink text-2xl" style={{ backgroundColor: cat.color }}>{cat.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg leading-tight min-[360px]:text-xl">{cat.title}</span>
                <span className="mt-0.5 flex items-center gap-1 text-sm font-bold text-ink/75">
                  {covered ? <><Check size={16} strokeWidth={3}/> Done · Revisit</> : `${cat.challenges.length} ${cat.challenges.length === 1 ? 'idea' : 'ideas'}`}
                </span>
              </span>
              <ChevronRight size={20} strokeWidth={3} className="shrink-0"/>
            </button>;
          })}
        </div>
        {!allDone && done.size > 0 && <button onClick={showMemories} className="mt-4 min-h-11 w-full font-bold underline">Our memories</button>}
      </>}
    </div>
    <PhotoGallery isOpen={gallery} packId={pack.id} huntId={huntId} onClose={() => setGallery(false)} onPhotoDeleted={refreshPhotos} returnLabel="Back to our adventure" />
  </main>;
}

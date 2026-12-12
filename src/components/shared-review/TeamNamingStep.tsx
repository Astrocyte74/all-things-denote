import { useId, useState, type ReactNode } from 'react';
import { Plus, Search, Shuffle, Sparkles, Users, X } from 'lucide-react';
import type { GamePack } from '@/types';
import { MAX_NAME_POOL, teamNameIdeas, teamNameKey, type TeamNamingSettings } from '@/lib/teamNaming';
import { shuffledSuggestions } from '@/lib/eventNames';
import { cleanTeamName, TEAM_NAME_LIMIT } from '@/lib/teamName';
import { Chip } from './Chip';
import { defaultAllowCustom, teamNamingProblem, uniqueNames } from './teamNamingText';

const PREVIEW_COUNT = 6;

interface TeamNamingProps {
  pack: GamePack;
  value: TeamNamingSettings;
  onChange: (value: TeamNamingSettings, quickPick?: boolean) => void;
  customPermissionEdited: boolean;
  onCustomPermissionEdited: (edited: boolean) => void;
  pendingName: string;
  onPendingName: (name: string) => void;
}

export function TeamNamingStep({ pack, value, onChange, customPermissionEdited, onCustomPermissionEdited, pendingName, onPendingName }: TeamNamingProps) {
  const ids = { how: useId(), pool: useId() };
  const set = (patch: Partial<TeamNamingSettings>) => {
    const next = { ...value, ...patch };
    if (!customPermissionEdited && (patch.assignment || patch.pool)) next.allowCustom = defaultAllowCustom(next);
    onChange(next);
  };
  const ideas = teamNameIdeas(pack);
  const listLabel = pack.naming?.label ?? 'Suggested names';
  const problem = teamNamingProblem(value, pendingName);

  return (
    <div className="space-y-3 [overflow-anchor:none]">
      <Segmented
        label="Who picks the name?"
        labelId={ids.how}
        value={value.assignment}
        onChange={assignment => set({ assignment })}
        options={[
          { value: 'choose', label: 'Teams choose', icon: <Users className="h-4 w-4 shrink-0" aria-hidden="true" /> },
          { value: 'random', label: 'Assign randomly', icon: <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        ]}
        hint={value.assignment === 'choose' ? 'Teams pick an available name before joining.'
          : value.allowCustom ? 'The app picks a name at join unless the team types one first.'
            : 'The app gives each team a surprise name when they join.'}
      />
      <Segmented
        label="Which list should we use?"
        labelId={ids.pool}
        value={value.pool}
        onChange={pool => set({ pool })}
        options={[
          { value: 'all', label: listLabel },
          { value: 'selected', label: 'My list' },
        ]}
      />
      <button
        type="button"
        role="switch"
        aria-checked={value.allowCustom}
        onClick={() => { onCustomPermissionEdited(true); set({ allowCustom: !value.allowCustom }); }}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl text-left text-sm font-extrabold"
      >
        Teams can type their own name
        <span className={`inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-ink transition-colors ${value.allowCustom ? 'bg-go' : 'bg-white'}`}>
          <span className={`h-5 w-5 rounded-full border-2 border-ink bg-cream transition-transform ${value.allowCustom ? 'translate-x-[1.6rem]' : 'translate-x-1'}`} />
        </span>
      </button>
      {value.pool === 'all' ? (
        <NamePreview ideas={ideas} />
      ) : (
        <NamePicker
          names={value.names} ideas={ideas} listLabel={listLabel}
          onChange={(names, quickPick) => onChange({ ...value, names }, quickPick)}
          draft={pendingName} setDraft={onPendingName} problem={problem}
        />
      )}
    </div>
  );
}

function NamePreview({ ideas }: { ideas: readonly string[] }) {
  const [all, setAll] = useState(false);
  const id = useId();
  return (
    <div className="rounded-2xl bg-sun-soft px-3 pb-3">
      <div className="flex items-center justify-between gap-2 text-sm font-extrabold">
        <p className="flex items-center gap-1"><Sparkles aria-hidden="true" className="h-4 w-4" />{all ? 'All names' : 'Examples'}</p>
        <button type="button" className="min-h-11 underline underline-offset-4" aria-controls={id} aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `See all ${ideas.length}`}
        </button>
      </div>
      <ul id={id} className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm font-bold text-ink/80 sm:grid-cols-3">
        {(all ? ideas : ideas.slice(0, PREVIEW_COUNT)).map(name => <li key={name}>{name}</li>)}
      </ul>
    </div>
  );
}

function Segmented<T extends string>({ label, labelId, value, onChange, options, hint }: {
  label: string;
  labelId: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; icon?: ReactNode }>;
  hint?: string;
}) {
  return (
    <fieldset className="min-w-0">
      <legend id={labelId} className="font-extrabold">{label}</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-2xl border-2 border-ink bg-white p-1" role="radiogroup" aria-labelledby={labelId}>
        {options.map(option => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl px-1 text-center text-sm font-extrabold leading-tight has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-ink ${checked ? 'bg-ink text-cream' : 'text-ink/75 hover:bg-paper'}`}
            >
              <input type="radio" name={labelId} value={option.value} checked={checked} onChange={() => onChange(option.value)} className="sr-only" />
              {option.icon}
              {option.label}
            </label>
          );
        })}
      </div>
      {hint && <p className="mt-1.5 text-sm font-semibold text-ink/65">{hint}</p>}
    </fieldset>
  );
}

function NamePicker({ names, ideas, listLabel, onChange, draft, setDraft, problem }: {
  names: string[];
  ideas: readonly string[];
  listLabel: string;
  onChange: (names: string[], quickPick?: boolean) => void;
  draft: string;
  setDraft: (value: string) => void;
  problem: string | null;
}) {
  const ids = { search: useId(), add: useId(), list: useId() };
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const picked = uniqueNames(names);
  const pickedKeys = new Set(picked.map(teamNameKey));
  const full = picked.length >= MAX_NAME_POOL;
  const q = teamNameKey(query);
  const matches = ideas.filter(name => !pickedKeys.has(teamNameKey(name)) && teamNameKey(name).includes(q));
  const visible = q || showAll ? matches : matches.slice(0, PREVIEW_COUNT);
  const clean = cleanTeamName(draft);
  const duplicate = pickedKeys.has(teamNameKey(clean));

  const add = () => {
    if (!clean || duplicate || full) return;
    const standard = ideas.find(n => teamNameKey(n) === teamNameKey(clean));
    onChange([...picked, standard ?? clean]);
    setDraft('');
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold leading-snug text-ink/75">
        Your list comes first. If it runs out, extra teams get unused names from the full list.
      </p>
      {picked.length === 0 ? (
        <button type="button" onClick={() => onChange(ideas.slice(0, 5), true)} className="btn-3d btn-sun inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold">
          <Sparkles className="h-4 w-4" aria-hidden="true" /> Pick 5 for me
        </button>
      ) : (
        <div className="rounded-2xl bg-sun-soft px-3 pb-3">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-2 text-sm font-extrabold">
            <p aria-live="polite">{picked.length} picked{full && ' (limit)'}</p>
            {picked.length === 5 && picked.every(name => ideas.includes(name)) && (
              <button type="button" onClick={() => onChange(shuffledSuggestions(ideas, 5, picked), true)} className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4">
                <Shuffle className="h-4 w-4" aria-hidden="true" /> Shuffle 5
              </button>
            )}
            <button type="button" onClick={() => onChange([])} className="min-h-11 underline underline-offset-4">Clear list</button>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Selected names">
            {picked.map(name => (
              <li key={name} className="max-w-full">
                <button
                  type="button"
                  onClick={() => onChange(picked.filter(n => n !== name))}
                  className="inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-full border-2 border-ink bg-sun px-3 text-left text-sm font-extrabold leading-tight"
                  aria-label={`Remove ${name}`}
                >
                  <span className="min-w-0 break-words">{name}</span>
                  <X className="h-3.5 w-3.5 shrink-0" strokeWidth={3.5} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <label htmlFor={ids.add} className="text-sm font-extrabold">Add your own name</label>
        <div className="mt-1 flex gap-2">
          <input
            id={ids.add}
            value={draft}
            maxLength={TEAM_NAME_LIMIT}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
            enterKeyHint="done"
            autoComplete="off"
            autoCapitalize="words"
            disabled={full && !draft}
            placeholder="Type a team name"
            className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-ink bg-white px-3 font-bold placeholder:font-semibold placeholder:text-ink/45 focus:outline-none focus-visible:ring-4 focus-visible:ring-grape/40"
          />
          <button type="button" onClick={add} disabled={!clean || full || duplicate} className="btn-3d btn-white inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-3 font-extrabold text-ink">
            <Plus className="h-4 w-4" strokeWidth={3} aria-hidden="true" /> Add
          </button>
        </div>
        {problem && <p id="wiz-naming-problem" role="status" className="mt-2 text-sm font-bold">{duplicate ? 'Already on your list. Edit or clear the field.' : full ? 'List full. Remove a name or clear the field.' : problem}</p>}
      </div>
      {!full && (
        <div>
          <label htmlFor={ids.search} className="text-sm font-extrabold">Pick from suggestions</label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" aria-hidden="true" />
            <input
              id={ids.search} type="search" value={query} onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }}
              placeholder="Search names" autoComplete="off"
              className="min-h-11 w-full rounded-xl border-2 border-ink bg-white pl-9 pr-3 font-bold placeholder:font-semibold placeholder:text-ink/45 focus:outline-none focus-visible:ring-4 focus-visible:ring-grape/40"
            />
          </div>
          <ul id={ids.list} className="mt-2 flex flex-wrap gap-2" aria-label={listLabel}>
            {visible.map(name => (
              <li key={name} className="max-w-full">
                <Chip pressed={false} onClick={() => onChange([...picked, name])}>{name}</Chip>
              </li>
            ))}
          </ul>
          {visible.length === 0 && <p className="mt-2 text-sm font-semibold text-ink/65">No more matches. Add a name above.</p>}
          {!q && matches.length > PREVIEW_COUNT && (
            <button type="button" onClick={() => setShowAll(v => !v)} aria-controls={ids.list} aria-expanded={showAll} className="mt-2 min-h-11 px-1 text-sm font-extrabold text-ink/75 underline underline-offset-4 hover:text-ink">
              {showAll ? 'Show fewer' : `Show all ${matches.length}`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

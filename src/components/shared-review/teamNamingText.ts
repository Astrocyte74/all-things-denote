import type { GamePack } from '@/types';
import { MAX_NAME_POOL, teamNameKey, type TeamNamingSettings } from '@/lib/teamNaming';

/** A leader's shortlist or random draw takes precedence until they opt into typed names. */
export function defaultAllowCustom({ assignment, pool }: TeamNamingSettings) {
  return assignment === 'choose' && pool === 'all';
}

/** Drop duplicate names (by the shared identity key) and cap the pool. */
export function uniqueNames(names: readonly string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const name of names) {
    const key = teamNameKey(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
    if (out.length >= MAX_NAME_POOL) break;
  }
  return out;
}

/**
 * What gets sent on create. The draft keeps picked names even while the pool
 * is "all" (so switching back and forth loses nothing), but they're only sent
 * for a selected pool.
 */
export function normalizedTeamNaming(value: TeamNamingSettings): TeamNamingSettings {
  return { ...value, names: value.pool === 'selected' ? uniqueNames(value.names) : [] };
}

/** A reason creation can't go ahead, or null. Fewer names than teams is fine. */
export function teamNamingProblem(value: TeamNamingSettings, pendingName: string): string | null {
  if (value.pool === 'all') return null;
  if (pendingName.trim()) return 'Tap Add to include the name you typed, or clear the field.';
  return uniqueNames(value.names).length ? null : 'Pick at least one name or use the full list.';
}

export function describeTeamNaming(value: TeamNamingSettings, pack: GamePack): string {
  const count = uniqueNames(value.names).length;
  const list = value.pool === 'all'
    ? pack.naming?.label ?? 'the game list'
    : `your list of ${count} ${count === 1 ? 'name' : 'names'}`;
  if (value.assignment === 'choose') {
    return `Teams choose from ${list}${value.allowCustom ? ' or type their own' : ''}`;
  }
  return `The app picks at random from ${list}${value.allowCustom ? ' unless teams type their own' : ''}`;
}

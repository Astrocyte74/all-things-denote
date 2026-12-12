import type { GamePack } from '../types';

/** Keep the individual IDs for photos and undo. Only the goal display groups them. */
export function huntGoals(pack: GamePack) {
  return pack.categories.flatMap(category => pack.playMode === 'choice'
    ? [{ id: category.id, title: category.title, ids: category.challenges.map(c => c.id) }]
    : category.challenges.map(c => ({ id: c.id, title: c.title, ids: [c.id] })));
}

export function reachedGoals(goals: ReturnType<typeof huntGoals>, ids: Iterable<string>) {
  const completed = new Set(ids);
  return new Set(goals.filter(goal => goal.ids.some(id => completed.has(id))).map(goal => goal.id));
}

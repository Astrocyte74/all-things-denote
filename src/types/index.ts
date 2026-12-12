export interface Challenge {
  id: string;
  number: number;
  title: string;
  photoTarget: string;
  /** Short action shown in the idea picker. */
  preview?: string;
  /** Complete personal activities verbally, without a camera prompt. */
  noPhoto?: boolean;
  /** Optional, player-only nudge shown on request before completion. */
  photoHint?: string;
  gospelConnection: string;
  /** Optional suggestions for the team composing this scene. */
  teamStoryIdeas?: string[];
  scripture?: string;
  /** A passage shown BEFORE taking a photo, rather than a hidden answer. */
  scriptureClue?: {
    reference: string;
    excerpt: string;
    url: string;
    collection: 'Bible' | 'Book of Mormon';
  };
  completed: boolean;
}

export interface Category {
  id: string;
  title: string;
  icon: string;
  color: string;
  challenges: Challenge[];
}

export interface Rule {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface BonusItem {
  id: string;
  title: string;
  hint: string;
  connection: string;
  icon: string;
  color: string;
}

export interface Path {
  id: string;
  name: string;
  description: string;
  /** Where to send the team before the first clue, when the route has a physical start. */
  startLocation?: string;
  order: number[];
}

/** Visual tokens for a category or bonus stamp. */
export interface CategoryTheme {
  main: string;
  edge: string;
  soft: string;
  text: string;
  btn: string;
  art: string;
  emoji: string;
}

/** A chip on the landing page (e.g. "15 photos"). */
export interface StatChip {
  emoji: string;
  label: string;
}

/**
 * A complete, self-contained game. The whole app renders off the active pack,
 * so adding a new game = author one of these and register it in data/packs.
 */
export interface GamePack {
  /** In choice games, one activity per category completes the hunt. */
  playMode?: 'choice';
  leaderNote?: string;
  id: string;
  title: string;
  tagline: string;
  /** Short phrase for the setting ("the store", "the outdoors"). */
  setting: string;
  /** Short label under the game's name in the picker ("At the store"). Falls back to `setting`. */
  locationLabel?: string;
  mascotArt: string;
  mascotEmoji: string;
  mascotAlt: string;
  scriptureCitation: string;
  scriptureQuote: string;
  /** Landing-page blurb shown under the title. */
  blurb: string;
  /** Game-library presentation; adding a pack requires no chooser markup. */
  library: {
    summary: string;
    label: string;
    color: string;
    soft: string;
  };
  /** The first title and first five team names are the quick picks for group events. */
  naming?: {
    label: string;
    titles: readonly string[];
    teams: readonly string[];
  };
  /** Optional theme-specific wrap-up prompt. */
  discussionPrompt?: string;
  /** Optional team cue shown while composing a clue photo. */
  cluePrompt?: string;
  statChips: StatChip[];
  rules: Rule[];
  categories: Category[];
  bonusItems: BonusItem[];
  paths: Path[];
  categoryTheme: Record<string, CategoryTheme>;
  bonusArt: Record<string, { art: string; emoji: string }>;
}


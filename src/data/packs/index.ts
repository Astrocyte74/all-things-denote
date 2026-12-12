import type { GamePack } from '@/types';
import { scavengerPack } from './scavengerPack';
import { creationPack } from './creationPack';
import { christmasAdventurePack } from './christmasAdventurePack';
import { christmasPack } from './christmasPack';
import { scriptureDetectivesPack } from './scriptureDetectivesPack';
import { scriptureFreezeFramesPack } from './scriptureFreezeFramesPack';
import { validatePacks } from './defineThemePack';

/** All registered game packs. Add a new game by authoring a pack and listing it here. */
export const PACKS: GamePack[] = [scavengerPack, creationPack, christmasPack, christmasAdventurePack, scriptureDetectivesPack, scriptureFreezeFramesPack];
validatePacks(PACKS);

export const DEFAULT_PACK_ID = 'scavenger';

export function getPackById(id: string): GamePack {
  return PACKS.find((p) => p.id === id) ?? scavengerPack;
}

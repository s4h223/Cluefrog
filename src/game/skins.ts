export type Accessory = 'none' | 'crown' | 'sailor' | 'buoy-scarf' | 'spots' | 'halo';

export interface Skin {
  id: string;
  name: string;
  body: string;
  shade: string;
  belly: string;
  outline: string;
  cheek: string;
  accessory: Accessory;
  /** Unlocked by this achievement id (undefined = always available). */
  unlock?: string;
  blurb: string;
}

export const SKINS: Skin[] = [
  { id: 'classic', name: 'Classic', body: '#94D653', shade: '#5E9E3A', belly: '#D9F0A3', outline: '#13261A', cheek: '#E58C8C', accessory: 'none', blurb: 'The original pond hopper.' },
  { id: 'moss', name: 'Mossback', body: '#6FA84A', shade: '#3F6E2E', belly: '#C6DE8E', outline: '#10200F', cheek: '#D98A7A', accessory: 'spots', unlock: 'first-splash', blurb: 'Weathered by a thousand nights on the pond.' },
  { id: 'gilded', name: 'Gilded', body: '#F4CC62', shade: '#C08F2E', belly: '#FFF0B8', outline: '#3A2608', cheek: '#E8846A', accessory: 'none', unlock: 'golden-leap', blurb: 'Dipped in pure first-clue confidence.' },
  { id: 'moonlit', name: 'Moonlit', body: '#9FD8D0', shade: '#5C9C9A', belly: '#E4F5F0', outline: '#0E2428', cheek: '#C99BC9', accessory: 'halo', unlock: 'untouchable', blurb: 'Never once touched the water.' },
  { id: 'ember', name: 'Ember', body: '#F08A4B', shade: '#B4512A', belly: '#FFD3A8', outline: '#2E1208', cheek: '#FFE07A', accessory: 'none', unlock: 'max-momentum', blurb: 'Running hot at 3.5x.' },
  { id: 'royal', name: 'Pond Legend', body: '#94D653', shade: '#5E9E3A', belly: '#D9F0A3', outline: '#13261A', cheek: '#E58C8C', accessory: 'crown', unlock: 'pond-legend', blurb: 'Crowned at 135 meters.' },
  { id: 'lifeguard', name: 'Lifeguard', body: '#94D653', shade: '#5E9E3A', belly: '#D9F0A3', outline: '#13261A', cheek: '#E58C8C', accessory: 'buoy-scarf', unlock: 'comeback-kid', blurb: 'Fell in, climbed out, finished anyway.' },
  { id: 'sailor', name: 'Old Salt', body: '#7FC4A0', shade: '#4A8A6A', belly: '#D6F0DD', outline: '#0F2219', cheek: '#E58C8C', accessory: 'sailor', unlock: 'seven-seas', blurb: 'Seven straight days at sea.' },
  { id: 'neon', name: 'Glowfrog', body: '#C8FF5A', shade: '#7BC23A', belly: '#F2FFD0', outline: '#1B3A10', cheek: '#FF7AB6', accessory: 'none', unlock: 'centurion', blurb: 'Bright enough to read riddles by.' },
];

export const SKINS_BY_ID: Record<string, Skin> = Object.fromEntries(SKINS.map((s) => [s.id, s]));

export function getSkin(id: string | undefined): Skin {
  return (id && SKINS_BY_ID[id]) || SKINS[0];
}

import { MAX_DAILY_DISTANCE } from './constants';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: 'gold' | 'shield' | 'bolt' | 'crown' | 'heart' | 'wave' | 'drop' | 'hundred';
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-splash', name: 'First Splash', description: 'Finish your first daily run.', icon: 'drop' },
  { id: 'golden-leap', name: 'Golden Leap', description: 'Solve a riddle using only the first clue.', icon: 'gold' },
  { id: 'untouchable', name: 'Untouchable', description: 'Solve all six riddles without a single wrong guess.', icon: 'shield' },
  { id: 'max-momentum', name: 'Maximum Momentum', description: 'Leap at a 3.5x multiplier.', icon: 'bolt' },
  { id: 'centurion', name: 'Centurion', description: 'Travel 100m or more in a single day.', icon: 'hundred' },
  { id: 'pond-legend', name: 'Pond Legend', description: `Reach the maximum daily distance of ${MAX_DAILY_DISTANCE}m.`, icon: 'crown' },
  { id: 'comeback-kid', name: 'Never Give Up', description: 'Solve a riddle after three or more wrong guesses.', icon: 'heart' },
  { id: 'seven-seas', name: 'Seven Seas', description: 'Keep a seven-day daily streak.', icon: 'wave' },
];

export const ACHIEVEMENTS_BY_ID: Record<string, Achievement> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

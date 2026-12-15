export type GameId =
  | 'follow_ball'
  | 'missing_object'
  | 'find_intruder'
  | 'gesture_sequence'
  | 'memory_match';

export type GamePhase = 'idle' | 'preview' | 'moving' | 'choosing' | 'feedback';

export type SubscriptionPlan = 'free' | 'pro';

export interface Point2D {
  x: number;
  y: number;
}

export interface SlotPosition extends Point2D {
  slotIndex: number;
}

export interface BallEntity {
  id: string;
  isTarget: boolean;
  startSlot: number;
  endSlot: number;
  waypoints: Point2D[];
}

export interface SensoryProfile {
  calmMode: boolean;
  speedScale: number;
}

export interface RoundConfig {
  level: number;
  ballCount: number;
  durationMs: number;
  enableCamouflage: boolean;
  camouflageAtProgress: number;
  previousTargetEndSlot: number | null;
}

export interface GameProgress {
  level: number;
  bestLevel: number;
  streak: number;
}

export interface UserState {
  plan: SubscriptionPlan;
  sensory: SensoryProfile;
  progressByGame: Record<GameId, GameProgress>;
}

export interface VisualItem {
  id: string;
  emoji: string;
  label: string;
  category: string;
}

export interface MissingObjectRound {
  level: number;
  allItems: VisualItem[];
  remainingItems: VisualItem[];
  missingItem: VisualItem;
  options: VisualItem[];
  previewMs: number;
}

export interface IntruderRound {
  level: number;
  categoryName: string;
  items: VisualItem[];
  intruderId: string;
}

export interface GestureItem {
  id: string;
  emoji: string;
  label: string;
  color: string;
  calmColor: string;
}

export interface MemoryCardEntity {
  uid: string;
  pairId: string;
  emoji: string;
  label: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export const FREE_MAX_LEVEL = 3;

export const INITIAL_GAME_PROGRESS: GameProgress = {
  level: 1,
  bestLevel: 1,
  streak: 0,
};

export function createDefaultUserState(): UserState {
  return {
    plan: 'free',
    sensory: {
      calmMode: true,
      speedScale: 0.85,
    },
    progressByGame: {
      follow_ball: { ...INITIAL_GAME_PROGRESS },
      missing_object: { ...INITIAL_GAME_PROGRESS },
      find_intruder: { ...INITIAL_GAME_PROGRESS },
      gesture_sequence: { ...INITIAL_GAME_PROGRESS },
      memory_match: { ...INITIAL_GAME_PROGRESS },
    },
  };
}

import {
  BallEntity,
  FREE_MAX_LEVEL,
  RoundConfig,
  SensoryProfile,
  SlotPosition,
  SubscriptionPlan,
} from '../../domain/entities/GameTypes';
import { ArenaBounds, TrackingEngine } from '../../domain/services/TrackingEngine';

export interface StartRoundResult {
  requiresSubscription: boolean;
  config?: RoundConfig;
  slots?: SlotPosition[];
  balls?: BallEntity[];
}

export class StartTrackingRoundUseCase {
  execute(params: {
    level: number;
    plan: SubscriptionPlan;
    sensory: SensoryProfile;
    previousTargetEndSlot: number | null;
    bounds: ArenaBounds;
  }): StartRoundResult {
    if (params.level > FREE_MAX_LEVEL && params.plan === 'free') {
      return { requiresSubscription: true };
    }

    const ballCount = params.level >= 5 ? 4 : 3;
    const baseDurationMs = Math.max(5800, 9200 - params.level * 450);
    const adjustedDurationMs = Math.round(baseDurationMs / params.sensory.speedScale);

    const config: RoundConfig = {
      level: params.level,
      ballCount,
      durationMs: adjustedDurationMs,
      enableCamouflage: params.level >= 2,
      camouflageAtProgress: 0.22,
      previousTargetEndSlot: params.previousTargetEndSlot,
    };

    const slots = TrackingEngine.buildSlots(config.ballCount, params.bounds);
    const balls = TrackingEngine.createRound(config, slots, params.bounds);

    return { requiresSubscription: false, config, slots, balls };
  }
}

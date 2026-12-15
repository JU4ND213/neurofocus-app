import { BallEntity, Point2D, RoundConfig, SlotPosition } from '../entities/GameTypes';

export interface ArenaBounds {
  width: number;
  height: number;
}

export class TrackingEngine {
  static buildSlots(ballCount: number, bounds: ArenaBounds): SlotPosition[] {
    const slotY = bounds.height - 56;
    const horizontalPadding = 52;
    const usableWidth = bounds.width - horizontalPadding * 2;
    const step = ballCount > 1 ? usableWidth / (ballCount - 1) : 0;

    return Array.from({ length: ballCount }, (_, slotIndex) => ({
      slotIndex,
      x: ballCount === 1 ? bounds.width / 2 : horizontalPadding + step * slotIndex,
      y: slotY,
    }));
  }

  static createRound(
    config: RoundConfig,
    slots: SlotPosition[],
    bounds: ArenaBounds
  ): BallEntity[] {
    const indices = Array.from({ length: config.ballCount }, (_, i) => i);

    const candidateEndSlots = indices.filter(
      (idx) => idx !== config.previousTargetEndSlot
    );
    const targetEndSlot =
      candidateEndSlots[Math.floor(Math.random() * candidateEndSlots.length)];

    const shuffledStarts = this.shuffle([...indices]);
    const remainingEnds = this.shuffle(
      indices.filter((idx) => idx !== targetEndSlot)
    );

    const targetStartSlot = shuffledStarts[0];
    const decoyStartSlots = shuffledStarts.slice(1);

    const balls: BallEntity[] = [
      {
        id: 'target',
        isTarget: true,
        startSlot: targetStartSlot,
        endSlot: targetEndSlot,
        waypoints: this.generateWaypoints(
          slots[targetStartSlot],
          slots[targetEndSlot],
          config.level,
          bounds
        ),
      },
    ];

    decoyStartSlots.forEach((startSlot, i) => {
      const endSlot = remainingEnds[i];
      balls.push({
        id: 'decoy-' + i,
        isTarget: false,
        startSlot,
        endSlot,
        waypoints: this.generateWaypoints(
          slots[startSlot],
          slots[endSlot],
          config.level,
          bounds
        ),
      });
    });

    return balls;
  }

  static getBallPositionAt(
    ball: BallEntity,
    progress: number,
    bounds: ArenaBounds
  ): Point2D {
    const pts = ball.waypoints;
    if (pts.length === 0) return { x: 0, y: 0 };
    if (progress <= 0) return pts[0];
    if (progress >= 1) return pts[pts.length - 1];

    const eased = 0.5 - 0.5 * Math.cos(Math.PI * progress);
    const segments = pts.length - 1;
    const scaled = eased * segments;
    const i = Math.min(Math.floor(scaled), segments - 1);
    const f = scaled - i;

    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const f2 = f * f;
    const f3 = f2 * f;

    const rawX =
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * f +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * f2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * f3);

    const rawY =
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * f +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * f2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * f3);

    const pad = 28;
    return {
      x: Math.max(pad, Math.min(bounds.width - pad, rawX)),
      y: Math.max(pad, Math.min(bounds.height - pad, rawY)),
    };
  }

  private static generateWaypoints(
    start: SlotPosition,
    end: SlotPosition,
    level: number,
    bounds: ArenaBounds
  ): Point2D[] {
    const middlePoints = Math.min(4 + level, 10);
    const padX = 44;
    const padTop = 48;
    const maxPlayY = bounds.height - 110;

    const points: Point2D[] = [{ x: start.x, y: start.y }];

    for (let i = 0; i < middlePoints; i++) {
      points.push({
        x: padX + Math.random() * (bounds.width - padX * 2),
        y: padTop + Math.random() * Math.max(80, maxPlayY - padTop),
      });
    }

    points.push({ x: end.x, y: end.y });
    return points;
  }

  private static shuffle<T>(items: T[]): T[] {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
}

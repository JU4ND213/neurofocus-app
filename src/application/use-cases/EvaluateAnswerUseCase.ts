import { BallEntity, UserState } from '../../domain/entities/GameTypes';
import { RecordGameResultUseCase } from './RecordGameResultUseCase';

export interface EvaluationResult {
  isCorrect: boolean;
  targetEndSlot: number;
  updatedState: UserState;
}

export class EvaluateAnswerUseCase {
  constructor(private readonly recordResultUseCase: RecordGameResultUseCase) {}

  async execute(params: {
    selectedSlotIndex: number;
    balls: BallEntity[];
    currentState: UserState;
  }): Promise<EvaluationResult> {
    const target = params.balls.find((b) => b.isTarget);
    const targetEndSlot = target ? target.endSlot : 0;
    const isCorrect = params.selectedSlotIndex === targetEndSlot;

    const updatedState = await this.recordResultUseCase.execute({
      gameId: 'follow_ball',
      isCorrect,
      currentState: params.currentState,
    });

    return { isCorrect, targetEndSlot, updatedState };
  }
}

import { GameId, UserState } from '../../domain/entities/GameTypes';
import { IUserStateRepository } from '../../domain/repositories/IUserStateRepository';

export class RecordGameResultUseCase {
  constructor(private readonly repo: IUserStateRepository) {}

  async execute(params: {
    gameId: GameId;
    isCorrect: boolean;
    currentState: UserState;
  }): Promise<UserState> {
    const currentProgress = params.currentState.progressByGame[params.gameId];
    const nextLevel = params.isCorrect
      ? currentProgress.level + 1
      : currentProgress.level;

    const updatedState: UserState = {
      ...params.currentState,
      progressByGame: {
        ...params.currentState.progressByGame,
        [params.gameId]: {
          level: nextLevel,
          bestLevel: Math.max(currentProgress.bestLevel, nextLevel),
          streak: params.isCorrect ? currentProgress.streak + 1 : 0,
        },
      },
    };

    await this.repo.save(updatedState);
    return updatedState;
  }
}

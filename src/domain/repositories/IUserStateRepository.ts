import { UserState } from '../entities/GameTypes';

export interface IUserStateRepository {
  load(): Promise<UserState>;
  save(state: UserState): Promise<void>;
}

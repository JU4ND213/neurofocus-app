import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createDefaultUserState,
  UserState,
} from '../../domain/entities/GameTypes';
import { IUserStateRepository } from '../../domain/repositories/IUserStateRepository';

const STORAGE_KEY_V2 = '@neurofocus_user_state_v2';
const STORAGE_KEY_V1 = '@neurofocus_user_state_v1';

export class LocalUserStateRepository implements IUserStateRepository {
  async load(): Promise<UserState> {
    const defaults = createDefaultUserState();
    try {
      const rawV2 = await AsyncStorage.getItem(STORAGE_KEY_V2);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        return {
          ...defaults,
          ...parsed,
          sensory: { ...defaults.sensory, ...(parsed.sensory ?? {}) },
          progressByGame: {
            ...defaults.progressByGame,
            ...(parsed.progressByGame ?? {}),
          },
        };
      }

      // Migración automática limpia si existía estado v1
      const rawV1 = await AsyncStorage.getItem(STORAGE_KEY_V1);
      if (rawV1) {
        const old = JSON.parse(rawV1);
        const migrated: UserState = {
          plan: old.plan === 'pro' ? 'pro' : 'free',
          sensory: { ...defaults.sensory, ...(old.sensory ?? {}) },
          progressByGame: {
            ...defaults.progressByGame,
            follow_ball: {
              level: old.currentLevel ?? 1,
              bestLevel: old.highestLevel ?? 1,
              streak: old.streak ?? 0,
            },
          },
        };
        await this.save(migrated);
        return migrated;
      }

      return defaults;
    } catch {
      return defaults;
    }
  }

  async save(state: UserState): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
    } catch (error) {
      console.error('Error guardando estado local:', error);
    }
  }
}

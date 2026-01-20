import AsyncStorage from '@react-native-async-storage/async-storage';

type StorageValue = string | number | boolean | object | null;

export const storageUtil = {
  /**
   * Save a value to storage
   */
  async set<T extends StorageValue>(key: string, value: T): Promise<void> {
    try {
      const serialized =
        typeof value === 'string' ? value : JSON.stringify(value);

      await AsyncStorage.setItem(key, serialized);
    } catch (error) {
      console.error(`[Storage:set] ${key}`, error);
    }
  },

  /**
   * Get a value from storage
   */
  async get<T = unknown>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);

      if (value === null) return null;

      try {
        return JSON.parse(value) as T;
      } catch {
        // Value was a plain string
        return value as T;
      }
    } catch (error) {
      console.error(`[Storage:get] ${key}`, error);
      return null;
    }
  },

  /**
   * Remove a key from storage
   */
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`[Storage:remove] ${key}`, error);
    }
  },

  /**
   * Clear all storage (use with caution)
   */
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('[Storage:clear]', error);
    }
  },

  /**
   * Check if a key exists
   */
  async has(key: string): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value !== null;
    } catch {
      return false;
    }
  },
};

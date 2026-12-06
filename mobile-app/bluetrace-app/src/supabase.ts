import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = 'https://tmoodolxvbkqqvqxsxkv.supabase.co';
const supabaseKey = 'sb_publishable_4xE4wAymknnCHCLltPRYjQ_zq3Qz5Z2';

const memoryStorage = new Map<string, string>();
const isWeb = Platform.OS === 'web';

const authStorage = {
  getItem: async (key: string) => {
    if (isWeb) {
      return memoryStorage.get(key) ?? null;
    }
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return memoryStorage.get(key) ?? null;
    }
  },
  setItem: async (key: string, value: string) => {
    if (isWeb) {
      memoryStorage.set(key, value);
      return;
    }
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      memoryStorage.set(key, value);
    }
  },
  removeItem: async (key: string) => {
    if (isWeb) {
      memoryStorage.delete(key);
      return;
    }
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      memoryStorage.delete(key);
    }
  },
};

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
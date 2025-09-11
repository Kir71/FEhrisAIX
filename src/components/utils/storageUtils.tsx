'use client';

// Check if we're on the client side
const isClient: boolean = typeof window !== 'undefined';

interface StorageUtils {
  setItem: (key: string, value: any) => boolean | null;
  getItem: <T = string>(key: string, parseJSON?: boolean) => T | string | null;
  removeItem: (key: string) => boolean | undefined;
  clear: () => boolean | undefined;
}

const storage: StorageUtils = {
  // Set item with error handling
  setItem: (key: string, value: any): boolean | null => {
    if (!isClient) return null;

    try {
      // Convert objects to strings if necessary
      const valueToStore =
        typeof value === 'object' ? JSON.stringify(value) : value;

      localStorage.setItem(key, valueToStore);
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  },

  // Get item with error handling
  getItem: <T = string,>(key: string, parseJSON = false): T | string | null => {
    if (!isClient) return null;

    try {
      const item = localStorage.getItem(key);

      if (item === null) return null;

      // Parse JSON if requested
      if (parseJSON) {
        return JSON.parse(item) as T;
      }

      return item;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  },

  // Remove item
  removeItem: (key: string): boolean | undefined => {
    if (!isClient) return;

    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing from localStorage:', error);
      return false;
    }
  },

  // Clear all items
  clear: (): boolean | undefined => {
    if (!isClient) return;

    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  },
};

export default storage;

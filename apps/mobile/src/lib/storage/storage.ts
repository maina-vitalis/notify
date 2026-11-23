// src/storage/storage.ts
import { storage } from "./mmkv";

export const Storage = {
  set: (key: string, value: string | number | boolean) => {
    storage.set(key, value);
  },

  getString: (key: string) => storage.getString(key) ?? null,
  getNumber: (key: string) => storage.getNumber(key) ?? null,
  getBoolean: (key: string) => storage.getBoolean(key) ?? null,

  setObject: <T>(key: string, value: T) => {
    storage.set(key, JSON.stringify(value));
  },

  getObject: <T>(key: string): T | null => {
    const value = storage.getString(key);
    return value ? (JSON.parse(value) as T) : null;
  },

  remove: (key: string) => {
    storage.remove(key); // ← changed from .delete() to .remove() in v4
  },

  clear: () => {
    storage.clearAll();
  },

  contains: (key: string) => storage.contains(key),
};

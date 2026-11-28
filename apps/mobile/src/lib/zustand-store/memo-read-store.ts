import { create } from "zustand";
import {
  persist,
  createJSONStorage,
  type StateStorage,
} from "zustand/middleware";
import { storage } from "@/lib/storage/mmkv";

const mmkvStorageAdapter: StateStorage = {
  getItem: (name) => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => storage.remove(name),
};

interface MemoReadState {
  /** Ids of memos opened on this device */
  readMemoIds: string[];
  markMemoRead: (memoId: string) => void;
  clearReadMemos: () => void;
}

/**
 * Device-local read tracking. Server-side read receipts are tracked
 * separately; this only powers the unread indicators and filters.
 */
export const useMemoReadStore = create<MemoReadState>()(
  persist(
    (set) => ({
      readMemoIds: [],
      markMemoRead: (memoId) =>
        set((state) =>
          state.readMemoIds.includes(memoId)
            ? state
            : { readMemoIds: [...state.readMemoIds, memoId] },
        ),
      clearReadMemos: () => set({ readMemoIds: [] }),
    }),
    {
      name: "notify-memo-read",
      storage: createJSONStorage(() => mmkvStorageAdapter),
    },
  ),
);

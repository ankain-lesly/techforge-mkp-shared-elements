import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Define the theme types to ensure type safety.
export type Theme = "light" | "dark" | "system" | "fancy";

// Define the shape of our store's state.
// This interface makes the store strongly typed.
interface AppStore {
  // State properties
  // theme: Theme;
  // onlineStatus: {
  //   isOnline: boolean;
  //   isUpdating: boolean;
  // };
  isOnline: boolean;

  // Actions (functions that modify the state)
  // setTheme: (theme: Theme) => void;
  setIsOnline: (isOnline: boolean) => void;
}

// Create the Zustand store
// The `create` function takes a generic for the state type (`AppStore`)
// and returns a hook.
export const useAppStore = create<AppStore>()(
  // The `persist` middleware automatically saves the store's state
  // to a storage solution. This is essential for a mobile app
  // to remember user settings like theme.
  persist(
    // The main store logic, a function that takes `set` and `get`.
    // `set` is used to update the state.
    // `get` can be used to read the current state within an action.
    (set, get) => ({
      // Initial state
      // theme: "system",
      // onlineStatus: {
      //   isOnline: true,
      //   isUpdating: false,
      // },
      isOnline: false,
      // Action implementations
      // setTheme: (theme) => set({ theme }),
      setIsOnline: async (isOnline) => {
        set({
          isOnline,
        });
      },
    }),
    {
      // Persist configuration
      name: "app-storage-state", // A unique name for the storage key
      // Use `createJSONStorage` and `AsyncStorage` for React Native.
      storage: createJSONStorage(() => AsyncStorage),
      // Optionally, you can `partialize` the state to only save
      // specific parts of it.
      partialize: (state) => ({
        // theme: state.theme,
        // TODO: --- Backend will handle this
        isOnline: state.isOnline,
      }),
    },
  ),
);

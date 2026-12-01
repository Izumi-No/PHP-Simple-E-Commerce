import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Theme = "light" | "dark";

interface ThemeState {
	theme: Theme;
	toggleTheme: () => void;
	setTheme: (theme: Theme) => void;
	initializeTheme: () => void;
}

const STORAGE_KEY = "doceiro:theme";

export const useThemeStore = create<ThemeState>()(
	persist(
		(set, get) => ({
			theme: "light",

			toggleTheme: () => {
				const newTheme = get().theme === "dark" ? "light" : "dark";
				get().setTheme(newTheme);
			},

			setTheme: (theme: Theme) => {
				set({ theme });
				document.documentElement.classList.toggle("dark", theme === "dark");
			},

			initializeTheme: () => {
				const stored = get().theme;
				document.documentElement.classList.toggle("dark", stored === "dark");
			},
		}),
		{
			name: STORAGE_KEY,
			storage: createJSONStorage(() => localStorage),
			onRehydrateStorage: () => (state) => {
				if (state) {
					state.initializeTheme();
				}
			},
		},
	),
);

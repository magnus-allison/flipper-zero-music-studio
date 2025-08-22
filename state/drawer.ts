import { create } from 'zustand';

interface DrawerState {
	showFMF: boolean;
	setShowFMF: (show: boolean) => void;

	height: number;
	setHeight: (height: number) => void;
}

export const useDrawerStore = create<DrawerState>((set) => ({
	showFMF: false,
	setShowFMF: (show) => set({ showFMF: show }),

	height: 300,
	setHeight: (height) => set({ height })
}));

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DrawerState {
	showFMF: boolean;
	setShowFMF: (show: boolean) => void;

	height: number;
	setHeight: (height: number) => void;
}

export const useDrawerStore = create<DrawerState>()(
	persist(
		(set) => ({
			showFMF: false,
			setShowFMF: (show) => set({ showFMF: show }),

			height: 430,
			setHeight: (height) => set({ height })
		}),
		{
			name: 'drawer-settings'
		}
	)
);

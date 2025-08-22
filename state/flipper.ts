'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FlipperState {
	RGBBackground: boolean;
	setRGBBackground: (value: boolean) => void;
}

export const useFlipperStore = create<FlipperState>()(
	persist(
		(set) => ({
			RGBBackground: false,
			setRGBBackground: (value) => set({ RGBBackground: value })
		}),
		{
			name: 'flipper-settings'
		}
	)
);

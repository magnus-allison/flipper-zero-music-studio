import { FMFData } from '@/utils/fmf';
import { create } from 'zustand';

interface FMFState {
	data: FMFData | null;
	setFMFData: (data: FMFData) => void;

	currentStep: number;
	setCurrentStep: (currentStep: number) => void;

	currentNotes: string[];
	setCurrentNotes: (notes: string[]) => void;

	isPlaying: boolean;
	setIsPlaying: (isPlaying: boolean) => void;
}

export const useFMFState = create<FMFState>((set) => ({
	data: null,
	setFMFData: (data) => set({ data, currentStep: -1, currentNotes: [] }),

	currentStep: -1,
	setCurrentStep: (newStep) => set({ currentStep: newStep }),

	currentNotes: [],
	setCurrentNotes: (notes) => set({ currentNotes: notes }),

	isPlaying: false,
	setIsPlaying: (isPlaying) => set({ isPlaying })
}));

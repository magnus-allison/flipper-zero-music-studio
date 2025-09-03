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

	// Playback control functions - these will be set by the useGridPlayback hook
	playbackControls: {
		start: (() => void) | null;
		pause: (() => void) | null;
		stop: (() => void) | null;
	};
	setPlaybackControls: (controls: { start: () => void; pause: () => void; stop: () => void }) => void;
}

export const useFMFState = create<FMFState>((set) => ({
	data: null,
	setFMFData: (data) => set({ data }), // Don't reset currentStep when updating data

	currentStep: -1,
	setCurrentStep: (newStep) => set({ currentStep: newStep }),

	currentNotes: [],
	setCurrentNotes: (notes) => set({ currentNotes: notes }),

	isPlaying: false,
	setIsPlaying: (isPlaying) => set({ isPlaying }),

	playbackControls: {
		start: null,
		pause: null,
		stop: null
	},
	setPlaybackControls: (controls) => set({ playbackControls: controls })
}));

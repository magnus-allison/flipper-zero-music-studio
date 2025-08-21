import { FMFData } from '@/utils/fmf';
import { create } from 'zustand';

interface FMFState {
	data: FMFData | null;
	setFMFData: (data: FMFData) => void;
}

export const useFMFState = create<FMFState>((set) => ({
	data: null,
	setFMFData: (data) => set({ data })
}));

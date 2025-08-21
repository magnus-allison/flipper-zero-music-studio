import { create } from 'zustand';

interface FileState {
	files: string[];
	selectedFile: string | null;
	setSelectedFile: (file: string) => void;
}

export const useFileStore = create<FileState>((set) => ({
	files: [],
	selectedFile: null,
	setSelectedFile: (file: string) => set({ selectedFile: file })
}));

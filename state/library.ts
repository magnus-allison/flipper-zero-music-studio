'use client';
import { create } from 'zustand';
import { FMFData } from '@/utils/fmf';

export interface SongMetadata {
	id: string;
	filename: string;
	title: string;
	composer?: string;
	genre?: string;
	description?: string;
	tags: string[];
	createdAt: Date;
	updatedAt: Date;
	isFavorite: boolean;
	duration?: number; // in seconds
	bpm?: number;
}

export interface LibraryState {
	songs: SongMetadata[];
	recentFiles: string[];
	searchQuery: string;
	selectedGenre: string;
	sortBy: 'title' | 'composer' | 'createdAt' | 'updatedAt' | 'bpm';
	sortOrder: 'asc' | 'desc';
	showFavoritesOnly: boolean;
	isLoading: boolean;

	// Actions
	setSongs: (songs: SongMetadata[]) => void;
	addSong: (song: SongMetadata) => void;
	updateSong: (id: string, updates: Partial<SongMetadata>) => void;
	deleteSong: (id: string) => void;
	toggleFavorite: (id: string) => void;
	addToRecent: (filename: string) => void;
	setSearchQuery: (query: string) => void;
	setSelectedGenre: (genre: string) => void;
	setSortBy: (sortBy: LibraryState['sortBy']) => void;
	setSortOrder: (order: 'asc' | 'desc') => void;
	toggleShowFavoritesOnly: () => void;
	setLoading: (loading: boolean) => void;

	// Computed
	filteredSongs: () => SongMetadata[];
	getRecentSongs: () => SongMetadata[];
	getGenres: () => string[];
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
	songs: [],
	recentFiles: [],
	searchQuery: '',
	selectedGenre: '',
	sortBy: 'updatedAt',
	sortOrder: 'desc',
	showFavoritesOnly: false,
	isLoading: false,

	setSongs: (songs) => set({ songs }),

	addSong: (song) =>
		set((state) => ({
			songs: [...state.songs, song]
		})),

	updateSong: (id, updates) =>
		set((state) => ({
			songs: state.songs.map((song) =>
				song.id === id ? { ...song, ...updates, updatedAt: new Date() } : song
			)
		})),

	deleteSong: (id) =>
		set((state) => ({
			songs: state.songs.filter((song) => song.id !== id)
		})),

	toggleFavorite: (id) =>
		set((state) => ({
			songs: state.songs.map((song) =>
				song.id === id ? { ...song, isFavorite: !song.isFavorite, updatedAt: new Date() } : song
			)
		})),

	addToRecent: (filename) =>
		set((state) => ({
			recentFiles: [filename, ...state.recentFiles.filter((f) => f !== filename)].slice(0, 10) // Keep only last 10
		})),

	setSearchQuery: (searchQuery) => set({ searchQuery }),
	setSelectedGenre: (selectedGenre) => set({ selectedGenre }),
	setSortBy: (sortBy) => set({ sortBy }),
	setSortOrder: (sortOrder) => set({ sortOrder }),
	toggleShowFavoritesOnly: () => set((state) => ({ showFavoritesOnly: !state.showFavoritesOnly })),
	setLoading: (isLoading) => set({ isLoading }),

	filteredSongs: () => {
		const { songs, searchQuery, selectedGenre, sortBy, sortOrder, showFavoritesOnly } = get();

		let filtered = songs;

		// Filter by search query
		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			filtered = filtered.filter(
				(song) =>
					song.title.toLowerCase().includes(query) ||
					song.composer?.toLowerCase().includes(query) ||
					song.genre?.toLowerCase().includes(query) ||
					song.description?.toLowerCase().includes(query) ||
					song.tags.some((tag) => tag.toLowerCase().includes(query))
			);
		}

		// Filter by genre
		if (selectedGenre) {
			filtered = filtered.filter((song) => song.genre === selectedGenre);
		}

		// Filter favorites only
		if (showFavoritesOnly) {
			filtered = filtered.filter((song) => song.isFavorite);
		}

		// Sort
		filtered.sort((a, b) => {
			let aVal: any = a[sortBy];
			let bVal: any = b[sortBy];

			if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
				aVal = new Date(aVal).getTime();
				bVal = new Date(bVal).getTime();
			}

			if (typeof aVal === 'string') {
				aVal = aVal.toLowerCase();
				bVal = bVal?.toLowerCase() || '';
			}

			if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
			if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
			return 0;
		});

		return filtered;
	},

	getRecentSongs: () => {
		const { songs, recentFiles } = get();
		return recentFiles
			.map((filename) => songs.find((song) => song.filename === filename))
			.filter((song): song is SongMetadata => song !== undefined);
	},

	getGenres: () => {
		const { songs } = get();
		const genres = new Set(
			songs.map((song) => song.genre).filter((genre): genre is string => Boolean(genre))
		);
		return Array.from(genres).sort();
	}
}));

'use server';

import fs from 'fs/promises';
import path from 'path';
import { FMFData, generateFMF } from '@/utils/fmf';
import { SongMetadata } from '@/state/library';

const DEMO_DIR = path.join(process.cwd(), 'songs');
const USER_DIR = path.join(process.cwd(), 'user-songs');
const METADATA_FILE = path.join(USER_DIR, 'metadata.json');

// Ensure user directory exists
async function ensureUserDir() {
	try {
		await fs.access(USER_DIR);
	} catch {
		await fs.mkdir(USER_DIR, { recursive: true });
	}
}

// Load metadata from file
async function loadMetadata(): Promise<SongMetadata[]> {
	try {
		await ensureUserDir();
		const data = await fs.readFile(METADATA_FILE, 'utf-8');
		const metadata = JSON.parse(data);
		// Convert date strings back to Date objects
		return metadata.map((song: any) => ({
			...song,
			createdAt: new Date(song.createdAt),
			updatedAt: new Date(song.updatedAt)
		}));
	} catch {
		return [];
	}
}

// Save metadata to file
async function saveMetadata(metadata: SongMetadata[]) {
	await ensureUserDir();
	await fs.writeFile(METADATA_FILE, JSON.stringify(metadata, null, 2));
}

export async function getAllSongs(): Promise<SongMetadata[]> {
	const userMetadata = await loadMetadata();
	const demoFiles = await listDemoFiles();

	// Create metadata for demo files if they don't exist
	const demoMetadata: SongMetadata[] = demoFiles
		.filter((filename) => !userMetadata.find((song) => song.filename === filename))
		.map((filename) => ({
			id: `demo-${filename}`,
			filename,
			title: filename.replace('.fmf', '').replace(/_/g, ' '),
			composer: 'Demo',
			genre: 'Demo',
			description: 'Demo song included with the app',
			tags: ['demo'],
			createdAt: new Date('2025-01-01'),
			updatedAt: new Date('2025-01-01'),
			isFavorite: false
		}));

	return [...userMetadata, ...demoMetadata];
}

export async function listDemoFiles(): Promise<string[]> {
	try {
		const entries = await fs.readdir(DEMO_DIR, { withFileTypes: true });
		return entries
			.filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.fmf'))
			.map((e) => e.name)
			.sort((a, b) => a.localeCompare(b));
	} catch {
		return [];
	}
}

export async function saveSong(
	filename: string,
	data: FMFData,
	metadata: Omit<SongMetadata, 'id' | 'filename' | 'createdAt' | 'updatedAt'>
): Promise<SongMetadata> {
	await ensureUserDir();

	// Ensure filename has .fmf extension
	if (!filename.endsWith('.fmf')) {
		filename += '.fmf';
	}

	// Generate FMF content
	const fmfContent = generateFMF(data);

	// Save FMF file
	const filePath = path.join(USER_DIR, filename);
	await fs.writeFile(filePath, fmfContent);

	// Load existing metadata
	const allMetadata = await loadMetadata();

	// Check if song already exists
	let songMetadata: SongMetadata;
	const existingIndex = allMetadata.findIndex((song) => song.filename === filename);

	if (existingIndex >= 0) {
		// Update existing song
		songMetadata = {
			...allMetadata[existingIndex],
			...metadata,
			updatedAt: new Date(),
			bpm: data.bpm,
			duration: calculateDuration(data)
		};
		allMetadata[existingIndex] = songMetadata;
	} else {
		// Create new song
		songMetadata = {
			id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
			filename,
			...metadata,
			createdAt: new Date(),
			updatedAt: new Date(),
			bpm: data.bpm,
			duration: calculateDuration(data)
		};
		allMetadata.push(songMetadata);
	}

	// Save metadata
	await saveMetadata(allMetadata);

	return songMetadata;
}

export async function deleteSong(id: string): Promise<void> {
	const allMetadata = await loadMetadata();
	const song = allMetadata.find((s) => s.id === id);

	if (!song) {
		throw new Error('Song not found');
	}

	// Don't delete demo files
	if (song.id.startsWith('demo-')) {
		throw new Error('Cannot delete demo songs');
	}

	// Delete file
	const filePath = path.join(USER_DIR, song.filename);
	try {
		await fs.unlink(filePath);
	} catch {
		// File might not exist, that's okay
	}

	// Remove from metadata
	const updatedMetadata = allMetadata.filter((s) => s.id !== id);
	await saveMetadata(updatedMetadata);
}

export async function updateSongMetadata(
	id: string,
	updates: Partial<Omit<SongMetadata, 'id' | 'filename' | 'createdAt'>>
): Promise<SongMetadata> {
	const allMetadata = await loadMetadata();
	const songIndex = allMetadata.findIndex((s) => s.id === id);

	if (songIndex === -1) {
		throw new Error('Song not found');
	}

	// Don't update demo songs
	if (allMetadata[songIndex].id.startsWith('demo-')) {
		throw new Error('Cannot update demo songs');
	}

	const updatedSong = {
		...allMetadata[songIndex],
		...updates,
		updatedAt: new Date()
	};

	allMetadata[songIndex] = updatedSong;
	await saveMetadata(allMetadata);

	return updatedSong;
}

export async function exportSong(filename: string): Promise<string> {
	// Try user directory first, then demo directory
	let filePath = path.join(USER_DIR, filename);

	try {
		await fs.access(filePath);
	} catch {
		filePath = path.join(DEMO_DIR, filename);
	}

	return await fs.readFile(filePath, 'utf-8');
}

export async function importSong(filename: string, content: string): Promise<void> {
	await ensureUserDir();

	// Ensure filename has .fmf extension
	if (!filename.endsWith('.fmf')) {
		filename += '.fmf';
	}

	const filePath = path.join(USER_DIR, filename);
	await fs.writeFile(filePath, content);
}

// Helper function to calculate song duration
function calculateDuration(data: FMFData): number {
	const beatsPerSecond = data.bpm / 60;
	const totalBeats = data.notes.reduce((total, note) => {
		if (note.isRest) return total + 4 / note.duration;
		return total + (4 / note.duration) * (1 + note.dots * 0.5);
	}, 0);

	return Math.round(totalBeats / beatsPerSecond);
}

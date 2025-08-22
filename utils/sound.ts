'use client';

// Initialize audio context only on client side
let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;
let analyserNode: AnalyserNode | null = null;
let activeOscillator: OscillatorNode | null = null;
let activeGain: GainNode | null = null;

const getAudioContext = () => {
	if (typeof window === 'undefined') return null;
	if (!audioContext) {
		audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
	}
	return audioContext;
};

// Ensure a shared master gain and analyser in the audio graph
const ensureGraph = () => {
	const ctx = getAudioContext();
	if (!ctx) return null;
	if (!masterGain) {
		masterGain = ctx.createGain();
		masterGain.gain.setValueAtTime(1.0, ctx.currentTime);
	}
	if (!analyserNode) {
		analyserNode = ctx.createAnalyser();
		analyserNode.fftSize = 2048;
		analyserNode.smoothingTimeConstant = 0.85;
	}
	// Chain: masterGain -> analyser -> destination
	try {
		masterGain.disconnect();
	} catch {}
	masterGain.connect(analyserNode);
	try {
		analyserNode.disconnect();
	} catch {}
	analyserNode.connect(ctx.destination);
	return { ctx, masterGain, analyserNode };
};

export const getAnalyser = () => {
	const graph = ensureGraph();
	return graph?.analyserNode ?? null;
};

export const getMasterGain = () => {
	const graph = ensureGraph();
	return graph?.masterGain ?? null;
};

// Base frequencies for octave 4
const baseNoteFrequencies: { [key: string]: number } = {
	C: 261.63,
	'C#': 277.18,
	D: 293.66,
	'D#': 311.13,
	E: 329.63,
	F: 349.23,
	'F#': 369.99,
	G: 392.0,
	'G#': 415.3,
	A: 440.0,
	'A#': 466.16,
	B: 493.88
};

const getNoteFrequency = (note: string): number => {
	// Extract note and octave (e.g., "C4" -> ["C", "4"])
	const match = note.match(/^([A-G][#]?)(\d+)$/);
	if (!match) {
		console.error(`Invalid note format: ${note}`);
		return 440; // Return A4 as fallback
	}

	const [, noteName, octaveStr] = match;
	const octave = parseInt(octaveStr);

	// Get base frequency for the note
	const baseFreq = baseNoteFrequencies[noteName];
	if (!baseFreq) {
		console.error(`Unknown note: ${noteName}`);
		return 440; // Return A4 as fallback
	}

	// Adjust frequency for octave (relative to octave 4)
	return baseFreq * Math.pow(2, octave - 4);
};

export const playNote = (note: string, duration: number = 0.5) => {
	if (!note || note === 'P') return; // Skip rests

	const context = getAudioContext();
	if (!context || context.state !== 'running') {
		console.warn('AudioContext not ready for playback');
		return;
	}

	try {
		// Stop any currently playing oscillator to enforce monophony
		if (activeOscillator) {
			try {
				activeOscillator.stop(context.currentTime);
			} catch {}
			activeOscillator = null;
		}

		const oscillator = context.createOscillator();
		const gainNode = context.createGain();
		const master = getMasterGain();

		oscillator.connect(gainNode);
		if (master) {
			gainNode.connect(master);
		} else {
			// Fallback directly to destination if graph isn't ready
			gainNode.connect(context.destination);
		}

		oscillator.type = 'square';
		oscillator.frequency.setValueAtTime(getNoteFrequency(note), context.currentTime);

		gainNode.gain.setValueAtTime(0.5, context.currentTime);
		gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + duration);

		oscillator.start(context.currentTime);
		oscillator.stop(context.currentTime + duration);

		// Track as active so the next note can stop it
		activeOscillator = oscillator;
		activeGain = gainNode;
		oscillator.onended = () => {
			if (activeOscillator === oscillator) {
				activeOscillator = null;
				activeGain = null;
			}
		};
	} catch (error) {
		console.error('Error playing note:', error);
	}
};

// Initialize and warm up the audio context on first user interaction
export const initializeAudio = async (): Promise<boolean> => {
	try {
		const context = getAudioContext();
		if (!context) return false;

		// Resume if suspended
		if (context.state === 'suspended') {
			await context.resume();
		}

		// Warm up the audio pipeline with a silent note
		if (context.state === 'running') {
			const oscillator = context.createOscillator();
			const gainNode = context.createGain();

			oscillator.connect(gainNode);
			// Route through graph if available to keep analyzer warm
			const master = getMasterGain();
			if (master) gainNode.connect(master);
			else gainNode.connect(context.destination);

			// Silent note to initialize audio pipeline
			gainNode.gain.setValueAtTime(0, context.currentTime);
			oscillator.frequency.setValueAtTime(440, context.currentTime);

			oscillator.start(context.currentTime);
			oscillator.stop(context.currentTime + 0.01);

			// Small delay to ensure pipeline is ready
			await new Promise((resolve) => setTimeout(resolve, 50));
		}

		return context.state === 'running';
	} catch (error) {
		console.error('Failed to initialize audio:', error);
		return false;
	}
};

// Resume the audio context and ensure it's ready for playback
export const resumeAudio = async (): Promise<boolean> => {
	try {
		const context = getAudioContext();
		if (!context) return false; // No audio context available (SSR)

		if (context.state === 'suspended') {
			await context.resume();
		}

		// Wait for the context to be fully running and add a small buffer
		// to ensure audio pipeline is ready
		if (context.state === 'running') {
			// Create a silent note to "warm up" the audio pipeline
			const oscillator = context.createOscillator();
			const gainNode = context.createGain();

			oscillator.connect(gainNode);
			const master = getMasterGain();
			if (master) gainNode.connect(master);
			else gainNode.connect(context.destination);

			// Silent note
			gainNode.gain.setValueAtTime(0, context.currentTime);
			oscillator.frequency.setValueAtTime(440, context.currentTime);

			oscillator.start(context.currentTime);
			oscillator.stop(context.currentTime + 0.01);

			// Small delay to let the audio pipeline initialize
			await new Promise((resolve) => setTimeout(resolve, 100));
		}

		return context.state === 'running';
	} catch (e) {
		console.error('Failed to resume audio context', e);
		return false;
	}
};

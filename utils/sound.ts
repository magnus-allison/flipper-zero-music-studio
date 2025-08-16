'use client';

const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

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

	const oscillator = audioContext.createOscillator();
	const gainNode = audioContext.createGain();

	oscillator.connect(gainNode);
	gainNode.connect(audioContext.destination);

	oscillator.type = 'square';
	oscillator.frequency.setValueAtTime(getNoteFrequency(note), audioContext.currentTime);

	gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
	gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

	oscillator.start(audioContext.currentTime);
	oscillator.stop(audioContext.currentTime + duration);
};

// Resume the audio context (useful to call on user interaction before playback)
export const resumeAudio = async () => {
	try {
		if (audioContext.state === 'suspended') {
			await audioContext.resume();
		}
	} catch (e) {
		// noop
		console.error('Failed to resume audio context', e);
	}
};

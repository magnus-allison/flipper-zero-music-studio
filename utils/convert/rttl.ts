export interface RTTLData {
	name: string;
	duration: number;
	octave: number;
	bpm: number;
	notes: string[];
}

export const parseRTTL = (rttl: string): RTTLData | null => {
	try {
		// Split RTTL into name and data parts
		const parts = rttl.split(':');
		if (parts.length !== 3) {
			throw new Error('Invalid RTTL format. Expected format: Name:defaults:notes');
		}

		const name = parts[0].trim();
		const defaults = parts[1].trim();
		const noteString = parts[2].trim();

		// Parse defaults (d=duration, o=octave, b=bpm)
		const defaultValues = { d: 4, o: 5, b: 120 };
		const defaultPairs = defaults.split(',');

		for (const pair of defaultPairs) {
			const [key, value] = pair.split('=');
			if (key && value) {
				const k = key.trim() as keyof typeof defaultValues;
				defaultValues[k] = parseInt(value.trim());
			}
		}

		// Parse notes
		const notes = noteString
			.split(',')
			.map((note) => note.trim())
			.filter((note) => note.length > 0);

		return {
			name,
			duration: defaultValues.d,
			octave: defaultValues.o,
			bpm: defaultValues.b,
			notes
		};
	} catch (err) {
		return null;
	}
};

export const convertRTTLNote = (rttlNote: string, defaultDuration: number, defaultOctave: number): string => {
	// Parse RTTL note format: [duration][note][#][octave][.]
	const match = rttlNote.match(/^(\d+)?([a-gp])(#)?(\d+)?(\.+)?$/i);
	if (!match) {
		return '4P'; // Default to quarter pause if invalid
	}

	const [, durationStr, note, sharp, octaveStr, dots] = match;

	// Duration (if not specified, use default)
	let duration = durationStr ? parseInt(durationStr) : defaultDuration;

	// Handle dots (each dot adds half the duration)
	if (dots) {
		const dotCount = dots.length;
		for (let i = 0; i < dotCount; i++) {
			duration = Math.floor(duration * 1.5);
		}
	}

	// Note name
	const noteName = note.toUpperCase();

	// Handle pause
	if (noteName === 'P') {
		return `${duration}P`;
	}

	// Octave (if not specified, use default)
	const octave = octaveStr ? parseInt(octaveStr) : defaultOctave;

	// Sharp
	const sharpStr = sharp ? '#' : '';

	return `${duration}${noteName}${sharpStr}${octave}`;
};

export const convertRTTLToFMF = (rttlInput: string): { fmfContent: string; error?: string } => {
	if (!rttlInput.trim()) {
		return { fmfContent: '', error: 'Please enter RTTL data' };
	}

	const rtttlData = parseRTTL(rttlInput);
	if (!rtttlData) {
		return { fmfContent: '', error: 'Invalid RTTL format. Please check your input.' };
	}

	// Convert RTTL notes to FMF format
	const fmfNotes = rtttlData.notes.map((note) =>
		convertRTTLNote(note, rtttlData.duration, rtttlData.octave)
	);

	// Calculate estimated duration (rough estimate)
	const totalBeats = fmfNotes.reduce((sum, note) => {
		const duration = parseInt(note.match(/^\d+/)?.[0] || '4');
		return sum + 4 / duration; // Convert to quarter note equivalents
	}, 0);
	const estimatedDuration = Math.round((totalBeats * 60) / rtttlData.bpm);

	// Generate FMF content
	const fmfContent = `Filetype: Flipper Music Format
Version: 1
BPM: ${rtttlData.bpm}
Duration: ${estimatedDuration}
Octave: ${rtttlData.octave}
Notes: ${fmfNotes.join(', ')}`;

	return { fmfContent };
};

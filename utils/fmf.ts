export interface FMFNote {
	duration: number;
	note: string;
	isSharp: boolean;
	octave: number;
	dots: number;
	isRest: boolean;
}

export interface FMFData {
	version: number;
	bpm: number;
	defaultDuration: number;
	defaultOctave: number;
	notes: FMFNote[];
}

export const parseFMF = (content: string): FMFData => {
	const lines = content.split('\n');
	const data: FMFData = {
		version: 0,
		bpm: 120,
		defaultDuration: 4,
		defaultOctave: 4,
		notes: []
	};

	for (const line of lines) {
		const [key, value] = line.split(': ').map((s) => s.trim());
		switch (key) {
			case 'Version':
				data.version = parseInt(value);
				break;
			case 'BPM':
				data.bpm = parseInt(value);
				break;
			case 'Duration':
				data.defaultDuration = parseInt(value);
				break;
			case 'Octave':
				data.defaultOctave = parseInt(value);
				break;
			case 'Notes':
				data.notes = parseNotes(value, data.defaultDuration, data.defaultOctave);
				break;
		}
	}

	return data;
};

const parseNotes = (notesStr: string, defaultDuration: number, defaultOctave: number): FMFNote[] => {
	// Auto-detect delimiter: if there are commas, use comma delimiter, otherwise use space delimiter
	let noteTokens: string[];

	if (notesStr.includes(',')) {
		// Comma-delimited format (e.g., "4C4, 4C4., 8F5.....")
		noteTokens = notesStr
			.split(',')
			.map((note) => note.trim())
			.filter((note) => note.length > 0);
	} else {
		// Space-delimited format (e.g., "16F5..... 59P. 32F5......")
		noteTokens = notesStr.split(/\s+/).filter((note) => note.trim().length > 0);
	}

	return noteTokens.map((noteStr) => parseNote(noteStr.trim(), defaultDuration, defaultOctave));
};

const parseNote = (noteStr: string, defaultDuration: number, defaultOctave: number): FMFNote => {
	// Clean the note string to remove any trailing whitespace
	const cleanNoteStr = noteStr.trim();

	// Updated regex to be more precise about dots
	const regex = /^(\d+)?([A-GP])(#)?(\d+)?(\.*)$/;
	const match = cleanNoteStr.match(regex);

	if (!match) {
		console.error(`Invalid note format: "${noteStr}" (cleaned: "${cleanNoteStr}")`);
		throw new Error(`Invalid note format: ${noteStr}`);
	}

	const [, duration, note, sharp, octave, dots] = match;

	return {
		duration: duration ? parseInt(duration) : defaultDuration,
		note: note,
		isSharp: !!sharp,
		octave: octave ? parseInt(octave) : defaultOctave,
		dots: dots ? dots.length : 0,
		isRest: note === 'P'
	};
};

export const calculateNoteDuration = (note: FMFNote, bpm: number): number => {
	// Base duration in seconds for a whole note at the given BPM
	const wholeNoteDuration = (60 / bpm) * 4;

	// Calculate base duration for this note
	let duration = wholeNoteDuration / note.duration;

	// Apply dots: each dot makes the note 150% (1.5x) of its length
	// Formula: original_duration * (1.5^dots)
	if (note.dots > 0) {
		duration *= Math.pow(1.5, note.dots);
	}

	return duration;
};

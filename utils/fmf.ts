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
	duration: number;
	octave: number;
	notes: FMFNote[];
}

export const parseFMF = (content: string): FMFData => {
	const lines = content.split('\n');
	const data: FMFData = {
		version: 0,
		bpm: 120,
		duration: 4,
		octave: 4,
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
				data.duration = parseInt(value);
				break;
			case 'Octave':
				data.octave = parseInt(value);
				break;
			case 'Notes':
				data.notes = parseNotes(value, data.duration, data.octave);
				break;
		}
	}

	return data;
};

const parseNotes = (notesStr: string, defaultDuration: number, defaultOctave: number): FMFNote[] => {
	// Support mixed delimiters: commas and/or whitespace
	const noteTokens = notesStr
		.split(/[\s,]+/)
		.map((note) => note.trim())
		.filter((note) => note.length > 0);

	return noteTokens.map((noteStr) => parseNote(noteStr.trim(), defaultDuration, defaultOctave));
};

const parseNote = (noteStr: string, defaultDuration: number, defaultOctave: number): FMFNote => {
	// Clean the note string to remove any trailing whitespace
	const cleanNoteStr = noteStr.trim().toUpperCase();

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

	// Apply dots using geometric series: 1 + 1/2 + 1/4 + ... up to dots
	// Factor = 2 - 1 / (2^dots)
	if (note.dots > 0) {
		const factor = 2 - 1 / Math.pow(2, note.dots);
		duration *= factor;
	}

	return duration;
};

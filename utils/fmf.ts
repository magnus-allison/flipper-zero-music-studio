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
	return notesStr.split(',').map((noteStr) => parseNote(noteStr.trim(), defaultDuration, defaultOctave));
};

const parseNote = (noteStr: string, defaultDuration: number, defaultOctave: number): FMFNote => {
	const regex = /^(\d+)?([A-GP])(#)?(\d+)?(\.*)?$/;
	const match = noteStr.match(regex);

	if (!match) throw new Error(`Invalid note format: ${noteStr}`);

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

	// Apply dots
	for (let i = 0; i < note.dots; i++) {
		duration *= 1.5;
	}

	return duration;
};

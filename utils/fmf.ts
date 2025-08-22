export interface FMFData {
	version: number;
	bpm: number;
	duration: number;
	octave: number;
	notes: FMFNote[];
}

export interface FMFNote {
	duration: number;
	note: string;
	isSharp: boolean;
	octave: number;
	dots: number;
	isRest: boolean;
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

		if (value === undefined) continue;

		if (key === 'Version') data.version = parseInt(value);
		if (key === 'BPM') data.bpm = parseInt(value);
		if (key === 'Duration') data.duration = parseInt(value);
		if (key === 'Octave') data.octave = parseInt(value);
		if (key === 'Notes') data.notes = parseNotes(value, data);
	}

	return data;
};

const parseNotes = (notes: string, data: FMFData): FMFNote[] => {
	// Split by commas
	const noteArray = notes
		.split(',')
		.map((note) => note.trim())
		.filter((note) => note.length > 0);

	return noteArray.map((noteStr) => parseNote(noteStr.trim(), data));
};

const parseNote = (note: string, data: FMFData): FMFNote => {
	const cleanNote = note.trim().toLowerCase();
	console.log('Parsing note:', cleanNote);

	// Match pattern: optional duration + note letter + optional sharp + optional octave + optional dots
	// Examples: 16d#6, 32p, 8f#6, b6, p, c#7
	const regex = /^(\d+)?([a-gp])(#)?(\d+)?(\.*)$/;
	const match = cleanNote.match(regex);

	if (!match) {
		console.error(`Found Invalid Note: ${note}`);
		// Return a rest note as fallback
		return {
			duration: data.duration,
			note: 'P',
			isSharp: false,
			octave: data.octave,
			dots: 0,
			isRest: true
		};
	}

	const [, duration, key, sharp, octave, dots] = match;

	return {
		duration: duration ? parseInt(duration) : data.duration,
		note: key.toUpperCase(),
		isSharp: !!sharp,
		octave: octave ? parseInt(octave) : data.octave,
		dots: dots ? dots.length : 0,
		isRest: key.toLowerCase() === 'p'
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

export const generateFMF = (data: FMFData): string => {
	const lines = [
		'Filetype: Flipper Music Format',
		`Version: ${data.version}`,
		`BPM: ${data.bpm}`,
		`Duration: ${data.duration}`,
		`Octave: ${data.octave}`,
		`Notes: ${generateNotesString(data.notes)}`
	];

	return lines.join('\n') + '\n';
};

const generateNotesString = (notes: FMFNote[]): string => {
	return notes
		.map((note) => {
			let noteStr = '';

			// Add duration if different from default
			if (note.duration !== 4) {
				noteStr += note.duration;
			}

			// Add note
			noteStr += note.note;

			// Add sharp
			if (note.isSharp) {
				noteStr += '#';
			}

			// Add octave if different from default
			if (note.octave !== 4) {
				noteStr += note.octave;
			}

			// Add dots
			if (note.dots > 0) {
				noteStr += '.'.repeat(note.dots);
			}

			return noteStr;
		})
		.join(', ');
};

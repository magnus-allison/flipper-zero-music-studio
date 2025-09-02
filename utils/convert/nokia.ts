export interface NokiaComposerData {
	name: string;
	tempo: number;
	notes: string[];
}

export const parseNokiaComposer = (input: string): NokiaComposerData | null => {
	try {
		const lines = input
			.split('\n')
			.map((line) => line.trim())
			.filter((line) => line.length > 0);
		if (lines.length < 3) {
			throw new Error('Invalid Nokia Composer format');
		}

		// Extract name (first line)
		const name = lines[0].replace(/^.*-\s*/, '').trim();

		// Extract tempo
		const tempoLine = lines.find((line) => line.toLowerCase().includes('tempo:'));
		if (!tempoLine) {
			throw new Error('Tempo line not found');
		}
		const tempoMatch = tempoLine.match(/tempo:\s*(\d+)/i);
		const tempo = tempoMatch ? parseInt(tempoMatch[1]) : 120;

		// Extract notes (everything after tempo line)
		const notesStartIndex = lines.findIndex((line) => line.toLowerCase().includes('tempo:')) + 1;
		const notesText = lines.slice(notesStartIndex).join(' ');
		const notes = notesText
			.split(',')
			.map((note) => note.trim())
			.filter((note) => note.length > 0);

		return {
			name,
			tempo,
			notes
		};
	} catch (err) {
		return null;
	}
};

export const convertNokiaComposerNote = (nokiaNote: string): string => {
	// Parse Nokia Composer note format: [duration][#][note][octave] or [duration]- (pause)

	// Handle pause
	if (nokiaNote.includes('-')) {
		const durationMatch = nokiaNote.match(/^(\d+(?:\.\d+)?)/);
		const duration = durationMatch ? Math.round(parseFloat(durationMatch[1])) : 4;
		return `${duration}P`;
	}

	const match = nokiaNote.match(/^(\d+(?:\.\d+)?)?(#)?([a-g])(\d+)?$/i);
	if (!match) {
		return '4P'; // Default to quarter pause if invalid
	}

	const [, durationStr, sharp, note, octaveStr] = match;

	// Duration (convert float to nearest integer)
	let duration = durationStr ? Math.round(parseFloat(durationStr)) : 4;

	// Ensure valid duration values
	const validDurations = [1, 2, 4, 8, 16, 32];
	if (!validDurations.includes(duration)) {
		// Find closest valid duration
		duration = validDurations.reduce((prev, curr) =>
			Math.abs(curr - duration) < Math.abs(prev - duration) ? curr : prev
		);
	}

	// Note name
	const noteName = note.toUpperCase();

	// Octave (Nokia typically uses 1-3, convert to FMF 4-8 range)
	let octave = octaveStr ? parseInt(octaveStr) : 1;
	octave = octave + 3; // Convert Nokia octave 1-3 to FMF octave 4-6

	// Sharp
	const sharpStr = sharp ? '#' : '';

	return `${duration}${noteName}${sharpStr}${octave}`;
};

export const convertNokiaComposerToFMF = (nokiaInput: string): { fmfContent: string; error?: string } => {
	if (!nokiaInput.trim()) {
		return { fmfContent: '', error: 'Please enter Nokia Composer data' };
	}

	const nokiaData = parseNokiaComposer(nokiaInput);
	if (!nokiaData) {
		return { fmfContent: '', error: 'Invalid Nokia Composer format. Please check your input.' };
	}

	// Convert Nokia Composer notes to FMF format
	const fmfNotes = nokiaData.notes.map((note) => convertNokiaComposerNote(note));

	// Calculate estimated duration (rough estimate)
	const totalBeats = fmfNotes.reduce((sum, note) => {
		const duration = parseInt(note.match(/^\d+/)?.[0] || '4');
		return sum + 4 / duration; // Convert to quarter note equivalents
	}, 0);
	const estimatedDuration = Math.round((totalBeats * 60) / nokiaData.tempo);

	// Generate FMF content
	const fmfContent = `Filetype: Flipper Music Format
Version: 1
BPM: ${nokiaData.tempo}
Duration: ${estimatedDuration}
Octave: 5
Notes: ${fmfNotes.join(', ')}`;

	return { fmfContent };
};

export interface RenoiseData {
	songName: string;
	artist: string;
	bpm: number;
	octave: number;
	notes: string[];
}

export const parseRenoiseXML = (xmlContent: string): RenoiseData | null => {
	try {
		const parser = new DOMParser();
		const doc = parser.parseFromString(xmlContent, 'text/xml');

		// Check if it's a valid Renoise song
		if (doc.documentElement.tagName !== 'RenoiseSong') {
			throw new Error('Not a valid Renoise song XML');
		}

		// Extract metadata
		const songNameElement = doc.querySelector('GlobalSongData SongName');
		const artistElement = doc.querySelector('GlobalSongData Artist');
		const bpmElement = doc.querySelector('GlobalSongData BeatsPerMin');
		const octaveElement = doc.querySelector('GlobalSongData Octave');

		const songName = songNameElement?.textContent || 'Unknown Song';
		const artist = artistElement?.textContent || 'Unknown Artist';
		const bpm = parseInt(bpmElement?.textContent || '120');
		const octave = parseInt(octaveElement?.textContent || '5');

		// Extract notes - try phrases first, then patterns
		const notes: string[] = [];

		// Try to extract from instrument phrases (newer Renoise format)
		const phrases = doc.querySelectorAll('Instruments Instrument PhraseGenerator Phrases Phrase');

		if (phrases.length > 0) {
			// Parse phrase-based composition
			for (const phrase of phrases) {
				const lines = phrase.querySelectorAll('Lines Line');
				let lastIndex = 0;

				for (const line of lines) {
					const index = parseInt(line.getAttribute('index') || '0');
					const indexDelta = Math.max(1, index - lastIndex);

					// Get all note columns in this line
					const noteColumns = line.querySelectorAll('NoteColumns NoteColumn Note');

					if (noteColumns.length > 0) {
						// If there are multiple note columns, we'll take the first one
						// In a more advanced implementation, you could combine them or take the melody line
						const noteElement = noteColumns[0];
						let note = noteElement?.textContent || '';

						// Fill gaps with pauses
						for (let i = 1; i < indexDelta; i++) {
							notes.push('4P');
						}

						if (note && note !== 'OFF' && note !== '---') {
							// Clean up note format (e.g., "A-4" -> "A4")
							const cleanNote = note.replace(/-/g, '');
							notes.push(convertRenoiseNoteToFMF(cleanNote));
						} else {
							notes.push('4P');
						}

						lastIndex = index;
					}
				}
			}
		} else {
			// Fallback to pattern-based parsing (older format)
			const patterns = doc.querySelectorAll('PatternPool Patterns Pattern');

			for (const pattern of patterns) {
				let lastNote = '';
				let lastIndex = 0;

				const lines = pattern.querySelectorAll('Tracks PatternTrack Lines Line');

				for (const line of lines) {
					const index = parseInt(line.getAttribute('index') || '0');
					const indexDelta = index - lastIndex || 1;

					const noteElement = line.querySelector('NoteColumns NoteColumn Note');
					let note = noteElement?.textContent || '';

					// Clean up note format - remove dashes
					note = note.replace(/-/g, '');

					// Fill gaps with last note
					for (let i = 0; i < indexDelta - 1; i++) {
						if (lastNote) notes.push(lastNote);
					}

					if (note) {
						notes.push(note);
						lastNote = note;
					}

					lastIndex = index;
				}
			}
		}

		return {
			songName,
			artist,
			bpm,
			octave,
			notes: notes.filter((note) => note.length > 0)
		};
	} catch (err) {
		console.error('Error parsing Renoise XML:', err);
		return null;
	}
};

export const convertRenoiseNoteToFMF = (renoiseNote: string): string => {
	// Renoise notes are typically in format like "A4", "D5", "C6", "D#7", etc.
	if (!renoiseNote || renoiseNote === 'OFF' || renoiseNote === '---' || renoiseNote.trim() === '') {
		return '4P'; // Convert to pause
	}

	// Parse note format: [Note][Sharp][Octave]
	const match = renoiseNote.match(/^([A-G])(#)?(\d+)?$/i);
	if (!match) {
		return '4P'; // Default to pause if invalid
	}

	const [, noteLetter, sharp, octaveStr] = match;

	// Default duration (quarter note)
	const duration = 4;

	// Note name
	const noteName = noteLetter.toUpperCase();

	// Sharp
	const sharpStr = sharp ? '#' : '';

	// Octave (use provided or default to 5)
	let octave = octaveStr ? parseInt(octaveStr) : 5;

	// Ensure octave is within FMF range (typically 4-8)
	if (octave < 4) octave = 4;
	if (octave > 8) octave = 8;

	return `${duration}${noteName}${sharpStr}${octave}`;
};

export const convertRenoiseToFMF = (xmlInput: string): { fmfContent: string; error?: string } => {
	if (!xmlInput.trim()) {
		return { fmfContent: '', error: 'Please enter Renoise Song.xml content' };
	}

	const renoiseData = parseRenoiseXML(xmlInput);
	if (!renoiseData) {
		return { fmfContent: '', error: 'Invalid Renoise XML format. Please check your input.' };
	}

	// Convert Renoise notes to FMF format
	const fmfNotes = renoiseData.notes.map((note) => convertRenoiseNoteToFMF(note));

	// Calculate estimated duration (rough estimate)
	const totalBeats = fmfNotes.reduce((sum, note) => {
		const duration = parseInt(note.match(/^\d+/)?.[0] || '4');
		return sum + 4 / duration; // Convert to quarter note equivalents
	}, 0);
	const estimatedDuration = Math.round((totalBeats * 60) / renoiseData.bpm);

	// Generate FMF content
	const fmfContent = `Filetype: Flipper Music Format
Version: 1
BPM: ${renoiseData.bpm}
Duration: ${estimatedDuration}
Octave: ${renoiseData.octave}
Notes: ${fmfNotes.join(', ')}`;

	return { fmfContent };
};

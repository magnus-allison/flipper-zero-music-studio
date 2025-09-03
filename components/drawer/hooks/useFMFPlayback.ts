import { useEffect, useRef, useState } from 'react';
import type { FMFData, FMFNote } from '@/utils/fmf';
import { calculateNoteDuration } from '@/utils/fmf';
import { playNote, resumeAudio } from '@/utils/sound';
import { useFMFState } from '@/state/fmf';

export const useFMFPlayback = (data: FMFData, bpm: number) => {
	const { isPlaying, setIsPlaying } = useFMFState();
	const [currentNoteIndex, setCurrentNoteIndex] = useState(-1);
	const timeoutRef = useRef<number | null>(null);
	const startingRef = useRef<boolean>(false);

	const playNext = (index: number) => {
		if (index >= data.notes.length) {
			stop();
			return;
		}

		const note: FMFNote = data.notes[index];
		setCurrentNoteIndex(index);

		if (!note.isRest) {
			const noteName = `${note.note}${note.isSharp ? '#' : ''}${note.octave}`;
			const noteDuration = calculateNoteDuration(note, bpm);
			playNote(noteName, noteDuration);
		}

		const delayMs = calculateNoteDuration(note, bpm) * 1000;
		timeoutRef.current = window.setTimeout(() => playNext(index + 1), delayMs);
	};

	const start = async () => {
		if (startingRef.current || timeoutRef.current) return;
		startingRef.current = true;
		try {
			await resumeAudio();
			setIsPlaying(true);
			const startIndex = currentNoteIndex >= 0 ? currentNoteIndex : 0;
			playNext(startIndex);
		} finally {
			startingRef.current = false;
		}
	};

	const pause = () => {
		setIsPlaying(false);
		startingRef.current = false;
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
			timeoutRef.current = null;
		}
	};

	const stop = () => {
		pause();
		setCurrentNoteIndex(-1);
	};

	useEffect(() => () => pause(), []);

	return { isPlaying, currentNoteIndex, setCurrentNoteIndex, start, pause, stop } as const;
};

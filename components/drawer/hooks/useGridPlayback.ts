import { useEffect, useRef, useState } from 'react';
import { useFMFState } from '@/state/fmf';
import { playNote, resumeAudio } from '@/utils/sound';
import { calculateNoteDuration } from '@/utils/fmf';

export const useGridPlayback = (
	pitches: string[],
	gridRef: React.MutableRefObject<boolean[][]>,
	steps: number,
	loopStart: number | null,
	loopEnd: number | null
) => {
	const { data } = useFMFState();
	const bpm = data?.bpm || 120; // Default to 120 if not set
	const [isPlaying, setIsPlaying] = useState(false);
	const { currentStep, setCurrentStep, setCurrentNotes } = useFMFState();
	const timeoutRef = useRef<number | null>(null);
	const startingRef = useRef<boolean>(false);

	const start = async () => {
		if (startingRef.current || timeoutRef.current) return;
		startingRef.current = true;
		try {
			await resumeAudio();
			if (timeoutRef.current) return;
			setIsPlaying(true);
			// Decide the starting step respecting the loop range if present
			let step: number;
			if (loopStart !== null && loopEnd !== null) {
				const cs = currentStep;
				if (cs >= loopStart && cs <= loopEnd) {
					step = cs;
				} else {
					step = loopStart; // start at loopStart when outside the loop
				}
			} else {
				step = currentStep >= 0 ? currentStep : 0;
			}
			setCurrentStep(step);
			const tick = () => {
				if (!data || !data.notes || data.notes.length === 0) return;
				// Use FMF data for pitch/rest and duration per step
				const note = data.notes[step % data.notes.length];
				const delaySec = calculateNoteDuration(note, data.bpm);
				if (!note.isRest) {
					const noteName = `${note.note}${note.isSharp ? '#' : ''}${note.octave}`;
					playNote(noteName, delaySec);
					setCurrentNotes([noteName]);
				} else {
					setCurrentNotes([]);
				}
				setCurrentStep(step);

				// Compute next step respecting loop bounds
				if (loopStart !== null && loopEnd !== null) {
					step = step >= loopEnd ? loopStart : step + 1;
				} else {
					step = (step + 1) % steps;
				}

				// Schedule next tick with this step's duration
				timeoutRef.current = window.setTimeout(tick, Math.max(1, Math.round(delaySec * 1000)));
			};

			tick();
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
		setCurrentStep(-1);
		setCurrentNotes([]);
	};

	useEffect(() => () => pause(), []);

	return { isPlaying, start, pause, stop } as const;
};

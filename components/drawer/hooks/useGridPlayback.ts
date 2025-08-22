import { useEffect, useRef, useState } from 'react';
import { useFMFState } from '@/state/fmf';
import { playNote, resumeAudio } from '@/utils/sound';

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
	const intervalRef = useRef<number | null>(null);
	const startingRef = useRef<boolean>(false);

	const start = async () => {
		if (startingRef.current || intervalRef.current) return;
		startingRef.current = true;
		try {
			await resumeAudio();
			if (intervalRef.current) return;
			setIsPlaying(true);
			const intervalMs = 60_000 / bpm / 2; // eighth-note steps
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
			intervalRef.current = window.setInterval(() => {
				// Find a single active note for this step (monophonic)
				let selectedNote: string | null = null;
				for (let r = 0; r < gridRef.current.length; r++) {
					if (gridRef.current[r][step]) {
						selectedNote = pitches[r];
						break; // choose the first found (highest pitch row)
					}
				}
				if (selectedNote) {
					playNote(selectedNote, 60 / bpm / 2);
					setCurrentNotes([selectedNote]);
				} else {
					setCurrentNotes([]);
				}
				setCurrentStep(step);
				if (loopStart !== null && loopEnd !== null) {
					step = step >= loopEnd ? loopStart : step + 1;
				} else {
					step = (step + 1) % steps;
				}
			}, intervalMs);
		} finally {
			startingRef.current = false;
		}
	};

	const pause = () => {
		setIsPlaying(false);
		startingRef.current = false;
		if (intervalRef.current) {
			clearInterval(intervalRef.current);
			intervalRef.current = null;
		}
	};

	const stop = () => {
		pause();
		setCurrentStep(-1);
	};

	useEffect(() => () => pause(), []);

	return { isPlaying, start, pause, stop } as const;
};

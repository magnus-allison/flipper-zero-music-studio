import { useEffect, useRef } from 'react';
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
	const { data, isPlaying, setIsPlaying } = useFMFState();
	const { setCurrentNotes } = useFMFState();
	const timeoutRef = useRef<number | null>(null);
	const startingRef = useRef<boolean>(false);

	const start = async () => {
		// Read currentStep fresh from the state instead of capturing it in closure
		const currentStep = useFMFState.getState().currentStep;
		console.log('start() called - currentStep:', currentStep, 'isPlaying:', isPlaying);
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
				// When resuming (currentStep >= 0), start from the next step
				// When starting fresh (currentStep < 0), start from 0
				if (currentStep >= 0) {
					// Resume: start from the next step after where we paused
					step = (currentStep + 1) % (data?.notes?.length || 1);
				} else {
					// Start fresh: begin from the beginning
					step = 0;
				}
				console.log('Starting playback - currentStep:', currentStep, 'starting at step:', step);
			}
			useFMFState.getState().setCurrentStep(step);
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
				useFMFState.getState().setCurrentStep(step);

				// Compute next step respecting loop bounds
				if (loopStart !== null && loopEnd !== null) {
					step = step >= loopEnd ? loopStart : step + 1;
				} else {
					// Use the actual FMF data length instead of the steps parameter
					const totalSteps = data.notes.length;
					step = (step + 1) % totalSteps;
				}
				console.log('After playing note, currentStep set to:', step - 1, 'next step will be:', step);

				// Schedule next tick with this step's duration
				timeoutRef.current = window.setTimeout(tick, Math.max(1, Math.round(delaySec * 1000)));
			};

			tick();
		} finally {
			startingRef.current = false;
		}
	};

	const pause = () => {
		const currentStep = useFMFState.getState().currentStep;
		console.log('Pausing at currentStep:', currentStep);
		setIsPlaying(false);
		startingRef.current = false;
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
			timeoutRef.current = null;
		}
	};

	const stop = () => {
		pause();
		useFMFState.getState().setCurrentStep(-1);
		setCurrentNotes([]);
	};

	useEffect(() => () => pause(), []);

	return { isPlaying, start, pause, stop } as const;
};

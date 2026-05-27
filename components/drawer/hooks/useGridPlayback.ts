import { useEffect, useRef } from 'react';
import { useFMFState } from '@/state/fmf';
import { playNote, resumeAudio } from '@/utils/sound';
import { calculateNoteDuration, type FMFNote } from '@/utils/fmf';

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
				// starting at computed step
			}
			useFMFState.getState().setCurrentStep(step);
			const tick = () => {
				if (!data) return;
				if (!Number.isFinite(steps) || steps <= 0) return;

				// Determine active note from the editable grid for this step
				let activeRow = -1;
				const rows = gridRef.current || [];
				for (let r = 0; r < rows.length; r++) {
					if (rows[r] && rows[r][step]) {
						activeRow = r;
						break;
					}
				}

				// Base timing from original FMF data at this step (preserve rhythm)
				const base =
					data.notes && data.notes.length > 0
						? data.notes[step % data.notes.length]
						: ({ duration: data.duration ?? 4, dots: 0 } as Partial<FMFNote>);

				// Build a synthetic FMFNote using grid pitch/rest but base duration/dots
				let synth: FMFNote;
				if (activeRow >= 0) {
					// Parse pitch from provided pitches list (e.g., "C#5")
					const pitch = pitches[activeRow] || `C${data.octave ?? 4}`;
					const m = pitch.match(/^([A-G])(#)?(\d+)$/);
					const letter = (m?.[1] as string) || 'C';
					const sharp = !!m?.[2];
					const octave = m?.[3] ? parseInt(m[3], 10) : data.octave ?? 4;
					synth = {
						duration: (base as FMFNote).duration ?? data.duration ?? 4,
						note: letter,
						isSharp: sharp,
						octave,
						dots: (base as FMFNote).dots ?? 0,
						isRest: false
					};
				} else {
					synth = {
						duration: (base as FMFNote).duration ?? data.duration ?? 4,
						note: 'P',
						isSharp: false,
						octave: data.octave ?? 4,
						dots: (base as FMFNote).dots ?? 0,
						isRest: true
					};
				}

				const delaySec = calculateNoteDuration(synth, data.bpm);
				if (!synth.isRest) {
					const noteName = `${synth.note}${synth.isSharp ? '#' : ''}${synth.octave}`;
					playNote(noteName, delaySec);
					setCurrentNotes([noteName]);
				} else {
					setCurrentNotes([]);
				}
				useFMFState.getState().setCurrentStep(step);

				// Compute next step respecting loop bounds (use grid steps)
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
		useFMFState.getState().setCurrentStep(-1);
		setCurrentNotes([]);
	};

	useEffect(() => () => pause(), []);

	return { isPlaying, start, pause, stop } as const;
};

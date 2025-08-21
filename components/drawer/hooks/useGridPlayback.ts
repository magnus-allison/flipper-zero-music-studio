import { useEffect, useRef, useState } from 'react';
import { playNote, resumeAudio } from '@/utils/sound';

export const useGridPlayback = (
	pitches: string[],
	gridRef: React.MutableRefObject<boolean[][]>,
	bpm: number,
	steps: number,
	loopStart: number | null,
	loopEnd: number | null
) => {
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentStep, setCurrentStep] = useState(-1);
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
			let step = currentStep >= 0 ? currentStep : loopStart !== null ? loopStart : 0;
			setCurrentStep(step);
			intervalRef.current = window.setInterval(() => {
				for (let r = 0; r < gridRef.current.length; r++) {
					if (gridRef.current[r][step]) {
						playNote(pitches[r], 60 / bpm / 2);
					}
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

	return { isPlaying, currentStep, setCurrentStep, start, pause, stop } as const;
};

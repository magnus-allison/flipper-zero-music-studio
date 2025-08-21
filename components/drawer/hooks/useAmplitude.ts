import { useEffect, useRef, useState } from 'react';
import { getAnalyser, resumeAudio } from '@/utils/sound';

// Returns a normalized amplitude (0..1) using time-domain RMS
export const useAmplitude = () => {
	const [amplitude, setAmplitude] = useState(0);
	const rafRef = useRef<number | null>(null);
	const dataRef = useRef<any>(null);
	const analyserRef = useRef<AnalyserNode | null>(null);

	useEffect(() => {
		let mounted = true;

		const ensureAnalyser = async () => {
			await resumeAudio();
			const analyser = getAnalyser();
			if (!analyser) return;
			analyserRef.current = analyser;
			dataRef.current = new Float32Array(analyser.fftSize as number);

			const loop = () => {
				if (!mounted) return;
				const analyser = analyserRef.current;
				const buf = dataRef.current;
				if (analyser && buf) {
					(analyser as any).getFloatTimeDomainData(buf as Float32Array);
					// Compute RMS from -1..1 domain
					let sumSq = 0;
					for (let i = 0; i < buf.length; i++) {
						const v = buf[i];
						sumSq += v * v;
					}
					const rms = Math.sqrt(sumSq / buf.length);
					// Smooth and clamp
					setAmplitude((prev) => {
						const smooth = 0.6 * prev + 0.4 * rms;
						return Math.max(0, Math.min(1, smooth));
					});
				}
				rafRef.current = requestAnimationFrame(loop);
			};
			rafRef.current = requestAnimationFrame(loop);
		};

		ensureAnalyser();

		return () => {
			mounted = false;
			if (rafRef.current) cancelAnimationFrame(rafRef.current);
		};
	}, []);

	return amplitude;
};

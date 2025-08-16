'use client';
import { type FC, useState, useEffect, useRef, useMemo } from 'react';
import { FMFData, calculateNoteDuration } from '../../utils/fmf';
import { playNote, resumeAudio } from '../../utils/sound';
import { Piano } from '../Piano';
import { Controls } from './Controls';
import { cn } from '@/utils/cn';

interface Props {
	data: FMFData;
}

export const Sequencer: FC<Props> = ({ data }) => {
	const [isPlaying, setIsPlaying] = useState(false);
	const [bpm, setBpm] = useState(data.bpm || 120);
	const [currentStep, setCurrentStep] = useState(-1);
	const intervalRef = useRef<number | null>(null);
	const startingRef = useRef<boolean>(false);
	const timelineRef = useRef<HTMLDivElement>(null);
	const [expanded, setExpanded] = useState(true);
	const [showFMF, setShowFMF] = useState(false);

	// Sequencer grid: pitches from C5 down to C3 (example range)
	const pitches = useMemo(() => {
		// Octaves 3,4,5
		const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
		const result: string[] = [];
		for (let oct = 5; oct >= 3; oct--) {
			for (const n of names) result.push(`${n}${oct}`);
		}
		return result;
	}, []);

	// Steps: derive from notes length or default to 16
	const defaultSteps = Math.max(16, data.notes.length);
	const [steps, setSteps] = useState<number>(defaultSteps);

	// grid state: steps x pitches boolean
	const [grid, setGrid] = useState<boolean[][]>(() =>
		Array.from({ length: pitches.length }, () => Array.from({ length: defaultSteps }, () => false))
	);

	// Populate initial grid from FMF notes (simple mapping by sequentially assigning notes to steps)
	useEffect(() => {
		const newGrid = Array.from({ length: pitches.length }, () =>
			Array.from({ length: defaultSteps }, () => false)
		);
		let stepIndex = 0;
		for (const n of data.notes) {
			if (!n.isRest) {
				const name = `${n.note}${n.isSharp ? '#' : ''}${n.octave}`;
				const pitchRow = pitches.indexOf(name);
				if (pitchRow >= 0 && stepIndex < defaultSteps) {
					newGrid[pitchRow][stepIndex] = true;
				}
			}
			stepIndex = (stepIndex + 1) % defaultSteps;
		}
		setGrid(newGrid);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data.notes]);

	const toggleCell = (row: number, col: number) => {
		setGrid((g) => {
			const copy = g.map((r) => r.slice());
			copy[row][col] = !copy[row][col];
			return copy;
		});
	};

	const setCurrentStepTo = (step: number) => {
		setCurrentStep(step);
	};

	const startSequencer = async () => {
		// Guard: don't start if already starting or already have an interval
		if (startingRef.current || intervalRef.current) return;
		startingRef.current = true;
		try {
			await resumeAudio();
			// Double-check after awaiting
			if (intervalRef.current) return;
			setIsPlaying(true);
			const intervalMs = 60_000 / bpm / 2; // eighth-note steps
			let step = currentStep >= 0 ? currentStep : 0; // Resume from last position or start at 0
			setCurrentStep(step);
			intervalRef.current = window.setInterval(() => {
				// play all notes at this step
				for (let r = 0; r < grid.length; r++) {
					if (grid[r][step]) {
						playNote(pitches[r], 60 / bpm / 2);
					}
				}
				setCurrentStep(step);
				step = (step + 1) % steps;
			}, intervalMs);
		} finally {
			startingRef.current = false;
		}
	};

	const pauseSequencer = () => {
		setIsPlaying(false);
		startingRef.current = false;
		if (intervalRef.current) {
			clearInterval(intervalRef.current);
			intervalRef.current = null;
		}
		// Keep currentStep to resume from this position
	};

	const stopSequencer = () => {
		setIsPlaying(false);
		startingRef.current = false;
		if (intervalRef.current) {
			clearInterval(intervalRef.current);
			intervalRef.current = null;
		}
		setCurrentStep(-1); // Reset to beginning
	};

	const handlePlayPause = () => {
		if (isPlaying) pauseSequencer();
		else startSequencer();
	};

	const toggleExpanded = () => setExpanded((v) => !v);
	const toggleFMF = () => setShowFMF((v) => !v);

	// When steps changes, adjust grid width (add/remove columns) preserving toggles
	useEffect(() => {
		setGrid((g) =>
			g.map((row) => {
				const copy = row.slice(0, steps);
				while (copy.length < steps) copy.push(false);
				return copy;
			})
		);
	}, [steps]);

	// Push page content up by adding bottom padding equal to timeline height when expanded
	useEffect(() => {
		const previous = document.body.style.paddingBottom;
		if (expanded) {
			document.body.style.paddingBottom = '50vh';
		} else {
			document.body.style.paddingBottom = '3.5rem';
		}

		return () => {
			document.body.style.paddingBottom = previous;
		};
	}, [expanded]);

	useEffect(() => {
		return () => {
			startingRef.current = false;
			if (intervalRef.current) {
				clearInterval(intervalRef.current);
				intervalRef.current = null;
			}
		};
	}, []);

	const getCurrentNoteString = () => {
		if (currentStep === -1) return undefined;
		// Try to find any active note on current step to highlight piano
		for (let r = 0; r < pitches.length; r++) {
			if (grid[r][currentStep]) return pitches[r];
		}
		return undefined;
	};

	return (
		<>
			<Controls
				isPlaying={isPlaying}
				bpm={bpm}
				steps={steps}
				expanded={expanded}
				onPlayPause={handlePlayPause}
				onStop={stopSequencer}
				onChangeBpm={setBpm}
				onChangeSteps={setSteps}
				onToggleExpanded={toggleExpanded}
				onToggleFMF={toggleFMF}
			/>

			{showFMF && (
				<div className='mb-3 p-3 bg-[#0C0400] border border-[#FF8200] rounded-md text-[#FF8200] font-mono text-sm max-h-40 overflow-auto'>
					<div className='mb-2 font-bold text-base'>FMF Data:</div>
					<pre className='whitespace-pre-wrap'>{JSON.stringify(data, null, 2)}</pre>
				</div>
			)}

			<div
				ref={timelineRef}
				className='relative bg-[#0C0400] rounded-md overflow-auto flex-1 min-h-0 w-full border-[#FF8200] border-3'
			>
				<div className='grid grid-cols-[80px_minmax(0,1fr)]'>
					{/* Step numbers header */}
					<div className='col-span-2 grid grid-cols-[80px_minmax(0,1fr)] sticky top-0 z-10 bg-[#0C0400]'>
						<div className='text-white text-xs px-2 py-1 flex items-center uppercase bg-[#2C1200]/60 h-[22px]'></div>
						<div className='grid' style={{ gridTemplateColumns: `repeat(${steps}, 28px)` }}>
							{Array.from({ length: steps }).map((_, c) => (
								<div
									key={c}
									onClick={() => setCurrentStepTo(c)}
									className={cn(
										'w-[28px] h-[22px] flex items-center justify-center text-[10px] cursor-pointer select-none border-[#2C1200] text-white bg-[#2C1200]/60',
										currentStep === c &&
											'bg-[#FF8200] text-black font-bold border-white border-2 border-b-0'
									)}
								>
									{c + 1}
								</div>
							))}
						</div>
					</div>

					{/* Pitch labels */}
					<div className='col-span-1 flex flex-col text-white'>
						{pitches.map((p, r) => (
							<div
								key={p}
								className='h-[28px] flex items-center px-2 text-xs border-b border-[rgba(255,255,255,0.08)]'
							>
								{p}
							</div>
						))}
					</div>

					{/* Grid */}
					<div className='col-span-1'>
						<div className='relative'>
							<div
								className='grid'
								style={{ gridTemplateRows: `repeat(${pitches.length}, 28px)` }}
							>
								{pitches.map((p, r) => (
									<div key={p} className='flex'>
										{Array.from({ length: steps }).map((_, c) => (
											<div
												key={`${r}-${c}`}
												onClick={() => toggleCell(r, c)}
												className={cn(
													`w-[28px] h-[28px] bg-[#0C0400] border border-[#2C1200] flex items-center justify-center text-[10px] md:text-xs cursor-pointer select-none hover:bg-[rgba(255,255,255,0.08)]`,
													grid[r] &&
														grid[r][c] &&
														'bg-[#FF8200] hover:bg-[#FF8200]/80',
													currentStep === c &&
														'border-r-[#FFF] border-l-[#FFF] border-l-2 border-r-2'
												)}
											/>
										))}
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

'use client';
import { type FC, useState, useEffect, useRef, useMemo } from 'react';
import { FMFData, calculateNoteDuration } from '../../utils/fmf';
import { playNote, resumeAudio } from '../../utils/sound';
import { Piano } from '../Piano';
import { Controls } from './Controls';
import { cn } from '@/utils/cn';
import { NotePlayer } from './NotePlayer';
import { GridPlayer } from './GridPlayer';
import { ProgressBar } from './ProgressBar';

interface Props {
	data: FMFData;
}

export const Sequencer: FC<Props> = ({ data }) => {
	const [isPlaying, setIsPlaying] = useState(false);
	const [bpm, setBpm] = useState(data.bpm || 120);
	const [currentStep, setCurrentStep] = useState(-1);
	const [currentNoteIndex, setCurrentNoteIndex] = useState(-1); // For FMF playback progress
	const intervalRef = useRef<number | null>(null);
	const startingRef = useRef<boolean>(false);
	const timelineRef = useRef<HTMLDivElement>(null);
	const [expanded, setExpanded] = useState(true);
	const [showFMF, setShowFMF] = useState(false);
	const [zoom, setZoom] = useState(1);

	// Loop selection state
	const [loopStart, setLoopStart] = useState<number | null>(null);
	const [loopEnd, setLoopEnd] = useState<number | null>(null);
	const [isDraggingLoop, setIsDraggingLoop] = useState(false);
	const [dragStartStep, setDragStartStep] = useState<number | null>(null);

	// Touch/pinch zoom state
	const lastTouchDistance = useRef<number | null>(null);
	const initialZoom = useRef<number>(1);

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

	// Keep a ref to the current grid for the interval callback
	const gridRef = useRef(grid);

	// Keep gridRef synchronized with grid state
	useEffect(() => {
		gridRef.current = grid;
	}, [grid]);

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
		gridRef.current = newGrid; // Update the ref
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data.notes]);

	const toggleCell = (row: number, col: number) => {
		setGrid((g) => {
			const copy = g.map((r) => r.slice());
			copy[row][col] = !copy[row][col];
			gridRef.current = copy; // Update the ref
			return copy;
		});
	};

	const setCurrentStepTo = (step: number) => {
		setCurrentStep(step);
	};

	// Loop selection handlers
	const handleStepMouseDown = (step: number, e: React.MouseEvent) => {
		if (e.shiftKey) {
			// Shift+click for loop selection
			setIsDraggingLoop(true);
			setDragStartStep(step);
			setLoopStart(step);
			setLoopEnd(step);
			e.preventDefault();
		} else {
			// Normal click - set current step
			setCurrentStepTo(step);
		}
	};

	const handleStepMouseEnter = (step: number) => {
		if (isDraggingLoop && dragStartStep !== null) {
			const start = Math.min(dragStartStep, step);
			const end = Math.max(dragStartStep, step);
			setLoopStart(start);
			setLoopEnd(end);
		}
	};

	const handleStepMouseUp = () => {
		if (isDraggingLoop) {
			setIsDraggingLoop(false);
			setDragStartStep(null);
		}
	};

	const clearLoop = () => {
		setLoopStart(null);
		setLoopEnd(null);
	};

	// Check if a step is in the loop range
	const isStepInLoop = (step: number) => {
		if (loopStart === null || loopEnd === null) return false;
		return step >= loopStart && step <= loopEnd;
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
			let step = currentStep >= 0 ? currentStep : loopStart !== null ? loopStart : 0; // Resume from last position or loop start
			setCurrentStep(step);
			intervalRef.current = window.setInterval(() => {
				// play all notes at this step
				for (let r = 0; r < gridRef.current.length; r++) {
					if (gridRef.current[r][step]) {
						playNote(pitches[r], 60 / bpm / 2);
					}
				}
				setCurrentStep(step);

				// Handle loop or normal progression
				if (loopStart !== null && loopEnd !== null) {
					// Loop mode: stay within loop bounds
					step = step >= loopEnd ? loopStart : step + 1;
				} else {
					// Normal mode: wrap around entire sequence
					step = (step + 1) % steps;
				}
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

	const zoomIn = () => setZoom((z) => Math.min(3, z + 0.25)); // Max 300%
	const zoomOut = () => setZoom((z) => Math.max(0.5, z - 0.25)); // Min 50%

	// Pinch zoom handlers
	const getTouchDistance = (touches: React.TouchList) => {
		if (touches.length < 2) return null;
		const touch1 = touches[0];
		const touch2 = touches[1];
		return Math.sqrt(
			Math.pow(touch2.clientX - touch1.clientX, 2) + Math.pow(touch2.clientY - touch1.clientY, 2)
		);
	};

	const handleTouchStart = (e: React.TouchEvent) => {
		if (e.touches.length === 2) {
			const distance = getTouchDistance(e.touches);
			lastTouchDistance.current = distance;
			initialZoom.current = zoom;
			e.preventDefault();
			e.stopPropagation();
		} else if (e.touches.length > 2) {
			// Prevent multi-touch gestures that might trigger zoom
			e.preventDefault();
			e.stopPropagation();
		}
	};

	const handleTouchMove = (e: React.TouchEvent) => {
		if (e.touches.length === 2 && lastTouchDistance.current) {
			const distance = getTouchDistance(e.touches);
			if (distance) {
				const scale = distance / lastTouchDistance.current;
				const newZoom = Math.max(0.5, Math.min(3, initialZoom.current * scale));
				setZoom(newZoom);
			}
			e.preventDefault();
			e.stopPropagation();
		} else if (e.touches.length > 2) {
			// Prevent multi-touch gestures
			e.preventDefault();
			e.stopPropagation();
		}
	};

	const handleTouchEnd = (e: React.TouchEvent) => {
		lastTouchDistance.current = null;
		if (e.touches.length === 0) {
			// Reset when all touches are lifted
			e.preventDefault();
		}
	};

	// Trackpad/wheel zoom handler
	const handleWheel = (e: React.WheelEvent) => {
		if (e.ctrlKey || e.metaKey) {
			e.preventDefault();
			const delta = -e.deltaY * 0.01;
			setZoom((z) => Math.max(0.5, Math.min(3, z + delta)));
		}
	};

	// Calculate dynamic cell size based on zoom
	const cellSize = Math.round(28 * zoom);
	const pitchLabelWidth = Math.max(80, 80 * zoom);

	// Global mouse handlers for loop dragging
	useEffect(() => {
		const handleGlobalMouseUp = () => {
			if (isDraggingLoop) {
				setIsDraggingLoop(false);
				setDragStartStep(null);
			}
		};

		if (isDraggingLoop) {
			document.addEventListener('mouseup', handleGlobalMouseUp);
			return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
		}
	}, [isDraggingLoop]);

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

	// Prevent default zoom gestures globally when sequencer is active
	useEffect(() => {
		const preventZoom = (e: TouchEvent) => {
			if (e.touches.length > 1) {
				e.preventDefault();
			}
		};

		const preventWheel = (e: WheelEvent) => {
			if (e.ctrlKey || e.metaKey) {
				e.preventDefault();
			}
		};

		document.addEventListener('touchstart', preventZoom, { passive: false });
		document.addEventListener('touchmove', preventZoom, { passive: false });
		document.addEventListener('wheel', preventWheel, { passive: false });

		return () => {
			document.removeEventListener('touchstart', preventZoom);
			document.removeEventListener('touchmove', preventZoom);
			document.removeEventListener('wheel', preventWheel);
		};
	}, []);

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
				zoom={zoom}
				loopStart={loopStart}
				loopEnd={loopEnd}
				onPlayPause={handlePlayPause}
				onStop={stopSequencer}
				onChangeBpm={setBpm}
				onChangeSteps={setSteps}
				onToggleExpanded={toggleExpanded}
				onToggleFMF={toggleFMF}
				onZoomIn={zoomIn}
				onZoomOut={zoomOut}
				onClearLoop={clearLoop}
			/>

			{showFMF && (
				<div className='mb-3 p-3 bg-[#0C0400] border border-[#FF8200] rounded-md text-[#FF8200] font-mono text-sm max-h-40 overflow-auto'>
					<div className='mb-2 font-bold text-base'>FMF Data:</div>
					<pre className='whitespace-pre-wrap'>{JSON.stringify(data, null, 2)}</pre>
				</div>
			)}

			<ProgressBar data={data} currentNoteIndex={currentNoteIndex} />
			<NotePlayer
				grid={grid}
				pitches={pitches}
				cellSize={cellSize}
				pitchLabelWidth={pitchLabelWidth}
				steps={steps}
				currentStep={currentStep}
				timelineRef={timelineRef}
				zoom={zoom}
				toggleCell={toggleCell}
				handleTouchStart={handleTouchStart}
				handleTouchMove={handleTouchMove}
				handleTouchEnd={handleTouchEnd}
				handleWheel={handleWheel}
				handleStepMouseDown={handleStepMouseDown}
				handleStepMouseEnter={handleStepMouseEnter}
				handleStepMouseUp={handleStepMouseUp}
				isStepInLoop={isStepInLoop}
			/>
			<GridPlayer
				data={data}
				currentNoteIndex={currentStep}
				setCurrentNoteIndex={setCurrentStepTo}
				bpm={bpm}
			/>
		</>
	);
};

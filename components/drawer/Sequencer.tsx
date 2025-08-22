'use client';
import { type FC, useState, useEffect } from 'react';
import { FMFData } from '../../utils/fmf';
import { Controls } from './Controls';
import { NotePlayer } from './NotePlayer';
import { GridPlayer } from './GridPlayer';
import { ProgressBar } from './ProgressBar';
import { useSequencerGrid } from './hooks/useSequencerGrid';
import { useLoopSelection } from './hooks/useLoopSelection';
import { useZoom } from './hooks/useZoom';
import { useGridPlayback } from './hooks/useGridPlayback';
import { useFMFState } from '@/state/fmf';

export const Sequencer: FC = () => {
	const { data, setFMFData } = useFMFState();
	console.log('Sequencer render with data:', data);
	const [showFMF, setShowFMF] = useState(false);
	// Placeholder ref kept for API compatibility; not used directly here
	const timelineRef = { current: null as HTMLDivElement | null };

	const { pitches, steps, setSteps, grid, gridRef, toggleCell, gridReady } = useSequencerGrid(data);
	const {
		loopStart,
		loopEnd,
		handleStepMouseDown,
		handleStepMouseEnter,
		handleStepMouseUp,
		clearLoop,
		isStepInLoop
	} = useLoopSelection();
	const { zoom, zoomIn, zoomOut, handleTouchStart, handleTouchMove, handleTouchEnd, handleWheel } =
		useZoom(1);
	const { isPlaying, start, pause, stop } = useGridPlayback(pitches, gridRef, steps, loopStart, loopEnd);
	const { currentStep } = useFMFState();

	const handlePlayPause = () => {
		if (isPlaying) pause();
		else start();
	};

	const toggleFMF = () => setShowFMF((v) => !v);

	// Calculate dynamic cell size based on zoom
	const cellSize = Math.round(28 * zoom);
	const pitchLabelWidth = Math.max(80, 80 * zoom);

	// None - handled in hooks

	// DISABLE grid-to-FMF derivation to prevent overwriting parsed notes
	// useEffect(() => {
	// 	if (!data || !gridReady) return;
	// 	// Build notes: one column -> one note/rest (first active row wins)
	// 	const buildNotes = () => {
	// 		const notes = [] as FMFNote[];
	// 		for (let c = 0; c < steps; c++) {
	// 			let chosen: string | null = null;
	// 			for (let r = 0; r < pitches.length; r++) {
	// 				if (gridRef.current[r] && gridRef.current[r][c]) {
	// 					chosen = pitches[r];
	// 					break;
	// 				}
	// 			}
	// 			const prev = data.notes[c];
	// 			if (chosen) {
	// 				// chosen like "C#4" or "A4"
	// 				const m = chosen.match(/^([A-G])(#)?(\d+)$/);
	// 				if (m) {
	// 					const [, letter, sharp, oct] = m;
	// 					notes.push({
	// 						duration: prev?.duration ?? data.duration,
	// 						note: letter,
	// 						isSharp: !!sharp,
	// 						octave: parseInt(oct, 10),
	// 						dots: prev?.dots ?? 0,
	// 						isRest: false
	// 					});
	// 				} else {
	// 					// Fallback to rest if parsing fails
	// 					notes.push({
	// 						duration: prev?.duration ?? data.duration,
	// 						note: 'P',
	// 						isSharp: false,
	// 						octave: data.octave,
	// 						dots: prev?.dots ?? 0,
	// 						isRest: true
	// 					});
	// 				}
	// 			} else {
	// 				// No cell active in this column: keep previous parsed note if present; otherwise rest
	// 				if (prev) {
	// 					notes.push({ ...prev });
	// 				} else {
	// 					notes.push({
	// 						duration: data.duration,
	// 						note: 'P',
	// 						isSharp: false,
	// 						octave: data.octave,
	// 						dots: 0,
	// 						isRest: true
	// 					});
	// 				}
	// 			}
	// 		}
	// 		return notes;
	// 	};

	// 	const newNotes = buildNotes();
	// 	// Compare with existing to avoid loops
	// 	const old = data.notes;
	// 	const equal =
	// 		old.length === newNotes.length &&
	// 		old.every((n, i) => {
	// 			const m = newNotes[i];
	// 			return (
	// 				n.duration === m.duration &&
	// 				n.note === m.note &&
	// 				n.isSharp === m.isSharp &&
	// 				n.octave === m.octave &&
	// 				n.dots === m.dots &&
	// 				n.isRest === m.isRest
	// 			);
	// 		});
	// 	if (!equal) {
	// 		setFMFData({ ...data, notes: newNotes });
	// 	}
	// }, [grid, steps, pitches, data, setFMFData, gridRef, gridReady]);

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

	if (!data) {
		return (
			<div className='flex items-center justify-center h-full text-gray-500'>Loading FMF data...</div>
		);
	}

	return (
		<>
			<Controls
				isPlaying={isPlaying}
				steps={steps}
				zoom={zoom}
				loopStart={loopStart}
				loopEnd={loopEnd}
				onPlayPause={handlePlayPause}
				onStop={stop}
				onChangeSteps={setSteps}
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

			<ProgressBar />
			<NotePlayer
				grid={grid}
				pitches={pitches}
				cellSize={cellSize}
				pitchLabelWidth={pitchLabelWidth}
				steps={steps}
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
		</>
	);
};

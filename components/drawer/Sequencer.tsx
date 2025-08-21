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
import { useFMFPlayback } from './hooks/useFMFPlayback';
import { useFMFState } from '@/state/fmf';

interface Props {
	drawerHeightPx?: number;
}

export const Sequencer: FC<Props> = ({ drawerHeightPx }) => {
	const { data } = useFMFState();
	const [bpm, setBpm] = useState(data?.bpm || 120);
	const [expanded, setExpanded] = useState(true);
	const [showFMF, setShowFMF] = useState(false);
	// Placeholder ref kept for API compatibility; not used directly here
	const timelineRef = { current: null as HTMLDivElement | null };

	const { pitches, steps, setSteps, grid, gridRef, toggleCell } = useSequencerGrid(data);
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
	const { isPlaying, currentStep, setCurrentStep, start, pause, stop } = useGridPlayback(
		pitches,
		gridRef,
		bpm,
		steps,
		loopStart,
		loopEnd
	);
	const { currentNoteIndex } = useFMFPlayback(data, bpm); // prepared for FMF mode if needed later

	const handlePlayPause = () => {
		if (isPlaying) pause();
		else start();
	};

	const toggleExpanded = () => setExpanded((v) => !v);
	const toggleFMF = () => setShowFMF((v) => !v);

	// Calculate dynamic cell size based on zoom
	const cellSize = Math.round(28 * zoom);
	const pitchLabelWidth = Math.max(80, 80 * zoom);

	// None - handled in hooks

	// Push page content up by adding bottom padding equal to drawer height when expanded
	useEffect(() => {
		const previous = document.body.style.paddingBottom;
		if (expanded) {
			if (drawerHeightPx && drawerHeightPx > 0) {
				document.body.style.paddingBottom = `${drawerHeightPx}px`;
			} else {
				document.body.style.paddingBottom = '50vh';
			}
		} else {
			document.body.style.paddingBottom = '3.5rem';
		}
		return () => {
			document.body.style.paddingBottom = previous;
		};
	}, [expanded, drawerHeightPx]);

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
				bpm={bpm}
				steps={steps}
				expanded={expanded}
				zoom={zoom}
				loopStart={loopStart}
				loopEnd={loopEnd}
				onPlayPause={handlePlayPause}
				onStop={stop}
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

			<ProgressBar data={data} currentNoteIndex={currentStep} />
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
			<GridPlayer currentNoteIndex={currentStep} setCurrentNoteIndex={setCurrentStep} />
		</>
	);
};

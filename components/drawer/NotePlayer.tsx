import { type FC, type RefObject } from 'react';
import { cn } from '@/utils/cn';
import { useFMFState } from '@/state/fmf';

interface Props {
	timelineRef: RefObject<HTMLDivElement | null>;
	pitchLabelWidth: number;
	cellSize: number;
	zoom: number;
	steps: number;
	pitches: string[];
	grid: boolean[][];
	handleTouchStart: (e: React.TouchEvent) => void;
	handleTouchMove: (e: React.TouchEvent) => void;
	handleTouchEnd: (e: React.TouchEvent) => void;
	handleWheel: (e: React.WheelEvent) => void;
	handleStepMouseDown: (step: number, e: React.MouseEvent) => void;
	handleStepMouseEnter: (step: number) => void;
	handleStepMouseUp: () => void;
	isStepInLoop: (step: number) => boolean;
	toggleCell: (row: number, col: number) => void;
}

export const NotePlayer: FC<Props> = ({
	timelineRef,
	pitchLabelWidth,
	cellSize,
	zoom,
	steps,
	pitches,
	grid,
	handleTouchStart,
	handleTouchMove,
	handleTouchEnd,
	handleWheel,
	handleStepMouseDown,
	handleStepMouseEnter,
	handleStepMouseUp,
	isStepInLoop,
	toggleCell
}) => {
	const { currentStep, setCurrentStep } = useFMFState();
	return (
		<div
			ref={timelineRef}
			className='relative bg-black/40 rounded-lg overflow-auto flex-1 min-h-0 w-full border border-flipper-dark-orange/30'
			onTouchStart={handleTouchStart}
			onTouchMove={handleTouchMove}
			onTouchEnd={handleTouchEnd}
			onWheel={handleWheel}
			style={{ touchAction: 'none' }}
		>
			<div className='grid' style={{ gridTemplateColumns: `${pitchLabelWidth}px minmax(0,1fr)` }}>
				{/* Step numbers header */}
				<div
					className='col-span-2 grid sticky top-0 z-10 bg-black/60 backdrop-blur-sm'
					style={{ gridTemplateColumns: `${pitchLabelWidth}px minmax(0,1fr)` }}
				>
					<div
						className='text-flipper-orange/40 text-xs px-2 py-1 flex items-center uppercase border-b border-flipper-dark-orange/20'
						style={{ height: `${Math.round(22 * zoom)}px` }}
					></div>
					<div
						className='grid border-b border-flipper-dark-orange/20'
						style={{ gridTemplateColumns: `repeat(${steps}, ${cellSize}px)` }}
					>
						{Array.from({ length: steps }).map((_, c) => (
							<div
								key={c}
								onMouseDown={(e) => handleStepMouseDown(c, e)}
								onMouseEnter={() => handleStepMouseEnter(c)}
								onMouseUp={handleStepMouseUp}
								onClick={() => setCurrentStep(c)}
								role='button'
								tabIndex={0}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') setCurrentStep(c);
								}}
								className={cn(
									'flex items-center justify-center cursor-pointer select-none text-flipper-orange/50 font-mono tabular-nums transition-colors',
									isStepInLoop(c) && 'bg-yellow-500/20 text-yellow-400/80',
									!isStepInLoop(c) && 'hover:bg-flipper-dark-orange/20',
									currentStep === c && 'bg-flipper-orange text-black font-medium'
								)}
								style={{
									width: `${cellSize}px`,
									height: `${Math.round(22 * zoom)}px`,
									fontSize: `${Math.round(10 * zoom)}px`
								}}
							>
								{c + 1}
							</div>
						))}
					</div>
				</div>

				{/* Pitch labels */}
				<div className='col-span-1 flex flex-col'>
					{pitches.map((p, r) => (
						<div
							key={p}
							className='flex items-center px-2 text-flipper-orange/60 font-mono text-xs border-b border-flipper-dark-orange/10'
							style={{
								height: `${cellSize}px`,
								fontSize: `${Math.round(11 * zoom)}px`
							}}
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
							style={{ gridTemplateRows: `repeat(${pitches.length}, ${cellSize}px)` }}
						>
							{pitches.map((p, r) => (
								<div key={p} className='flex'>
									{Array.from({ length: steps }).map((_, c) => (
										<div
											key={`${r}-${c}`}
											onClick={() => toggleCell(r, c)}
											className={cn(
												'border border-flipper-dark-orange/30 flex items-center justify-center cursor-pointer select-none transition-all duration-75',
												// Base background color
												isStepInLoop(c) && !grid[r]?.[c] && 'bg-yellow-500/15',
												!isStepInLoop(c) && !grid[r]?.[c] && 'bg-black/50',
												// Note active state
												grid[r] &&
													grid[r][c] &&
													'bg-flipper-orange shadow-[0_0_6px_rgba(255,130,0,0.5)] rounded-[3px] border-flipper-orange',
												// Hover state (only when no note)
												!grid[r]?.[c] && 'hover:bg-flipper-dark-orange/30',
												// Current step indicator
												currentStep === c &&
													!grid[r]?.[c] &&
													'bg-flipper-orange/25 border-flipper-orange/50',
												currentStep === c &&
													grid[r]?.[c] &&
													'shadow-[0_0_10px_rgba(255,130,0,0.8)]'
											)}
											style={{
												width: `${cellSize}px`,
												height: `${cellSize}px`
											}}
										/>
									))}
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

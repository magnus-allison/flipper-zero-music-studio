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
			className='relative bg-[#0C0400] rounded-md overflow-auto flex-1 min-h-0 w-full border-flipper-dark-orange border-2'
			onTouchStart={handleTouchStart}
			onTouchMove={handleTouchMove}
			onTouchEnd={handleTouchEnd}
			onWheel={handleWheel}
			style={{ touchAction: 'none' }}
		>
			<div className='grid' style={{ gridTemplateColumns: `${pitchLabelWidth}px minmax(0,1fr)` }}>
				{/* Step numbers header */}
				<div
					className='col-span-2 grid sticky top-0 z-10 bg-[#0C0400]'
					style={{ gridTemplateColumns: `${pitchLabelWidth}px minmax(0,1fr)` }}
				>
					<div
						className='text-white text-xs px-2 py-1 flex items-center uppercase bg-[#2C1200]/60'
						style={{ height: `${Math.round(22 * zoom)}px` }}
					></div>
					<div className='grid' style={{ gridTemplateColumns: `repeat(${steps}, ${cellSize}px)` }}>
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
									'flex items-center justify-center cursor-pointer select-none border-[#2C1200] text-white/60',
									isStepInLoop(c) && 'bg-yellow-400/80 text-black font-bold',
									!isStepInLoop(c) && 'bg-[#2C1200]/60',
									currentStep === c &&
										'bg-[#FF8200] text-black font-bold border-white border-2 border-b-0'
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
				<div className='col-span-1 flex flex-col text-white'>
					{pitches.map((p, r) => (
						<div
							key={p}
							className='flex items-center px-2 border-b border-[rgba(255,255,255,0.08)]'
							style={{
								height: `${cellSize}px`,
								fontSize: `${Math.round(12 * zoom)}px`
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
												'border border-[#2C1200] flex items-center justify-center cursor-pointer select-none',
												// Base background color
												isStepInLoop(c) && !grid[r]?.[c] && 'bg-yellow-400/20',
												!isStepInLoop(c) && !grid[r]?.[c] && 'bg-[#0C0400]',
												// Note active state
												grid[r] && grid[r][c] && 'bg-[#FF8200] hover:bg-[#FF8200]/80',
												// Hover state (only when no note)
												!grid[r]?.[c] && 'hover:bg-[rgba(255,255,255,0.08)]',
												// Current step indicator
												currentStep === c &&
													'border-r-[#FFF] border-l-[#FFF] border-l-2 border-r-2'
											)}
											style={{
												width: `${cellSize}px`,
												height: `${cellSize}px`,
												fontSize: `${Math.round(10 * zoom)}px`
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

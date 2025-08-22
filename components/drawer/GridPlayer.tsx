import { type FC, useEffect, useRef } from 'react';
import { FMFData, calculateNoteDuration } from '@/utils/fmf';
import { playNote } from '@/utils/sound';
import { cn } from '@/utils/cn';
import { useFMFState } from '@/state/fmf';

export const GridPlayer: FC = () => {
	const { data, currentStep, setCurrentStep } = useFMFState();
	if (!data) return null;
	const total = data.notes.length;
	const containerRef = useRef<HTMLDivElement | null>(null);
	const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

	useEffect(() => {
		if (currentStep < 0 || currentStep >= total) return;
		const container = containerRef.current;
		const el = itemRefs.current[currentStep];
		if (!container || !el) return;
		const containerWidth = container.clientWidth;

		// Desired left-aligned position in scroll coordinates
		const target = el.offsetLeft;

		// Skip tiny scrolls to reduce jank
		const EPS = 4; // px tolerance
		if (Math.abs(container.scrollLeft - target) <= EPS) return;

		const maxScroll = container.scrollWidth - containerWidth;
		const clamped = Math.max(0, Math.min(maxScroll, target));
		container.scrollTo({ left: clamped, behavior: 'smooth' });
	}, [currentStep, total]);

	return (
		<div
			ref={containerRef}
			className='mt-2 overflow-x-auto scroll-smooth snap-x snap-mandatory hide-scrollbar'
		>
			<div className='grid grid-flow-col auto-cols-max gap-2 min-w-max pr-1'>
				{data.notes.map((note, index) => {
					const isCurrent = currentStep === index && total > 0;
					return (
						<div
							key={index}
							ref={(el) => {
								itemRefs.current[index] = el;
							}}
							className={cn(
								'px-1 rounded border text-center cursor-pointer transition-all snap-start',
								isCurrent
									? 'bg-flipper-orange text-black border-flipper-orange font-bold'
									: note.isRest
									? 'bg-[#2C1200] border-[#2C1200] text-gray-400'
									: 'bg-[#4F1900] border-flipper-orange/50 text-[#FF8200] hover:bg-[#FF8200]/20'
							)}
							onClick={() => {
								setCurrentStep(index);
								if (!note.isRest) {
									const noteName = `${note.note}${note.isSharp ? '#' : ''}${note.octave}`;
									const noteDuration = calculateNoteDuration(note, data.bpm);
									playNote(noteName, noteDuration);
								}
							}}
						>
							{/* <div className='text-xs opacity-60'>{index + 1}</div> */}
							<div className='font-mono text-xs'>
								{note.isRest ? (
									'REST'
								) : (
									<>
										{note.duration}
										{note.note}
										{note.isSharp ? '#' : ''}
										{note.octave}
										{'.'.repeat(note.dots)}
									</>
								)}
							</div>
							{/* {!note.isRest && (
								<div className='text-xs opacity-60'>
									{Math.round(calculateNoteDuration(note, data.bpm) * 1000)}ms
								</div>
							)} */}
						</div>
					);
				})}
			</div>
		</div>
	);
};

import { type FC, useEffect, useRef, useLayoutEffect } from 'react';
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

	useLayoutEffect(() => {
		if (currentStep < 0 || currentStep >= total) return;
		const container = containerRef.current;
		const el = itemRefs.current[currentStep];
		if (!container || !el) return;

		// Scroll instantly to put the active element at the left edge
		const target = el.offsetLeft;
		const containerWidth = container.clientWidth;
		const maxScroll = container.scrollWidth - containerWidth;
		const clamped = Math.max(0, Math.min(maxScroll, target));

		container.scrollLeft = clamped;
	}, [currentStep, total]);

	return (
		<div
			ref={containerRef}
			className='overflow-x-auto scroll-smooth snap-x snap-mandatory hide-scrollbar py-1'
		>
			<div className='flex gap-1 min-w-max'>
				{data.notes.map((note, index) => {
					const isCurrent = currentStep === index && total > 0;
					return (
						<div
							key={index}
							ref={(el) => {
								itemRefs.current[index] = el;
							}}
							className={cn(
								'px-1.5 py-0.5 rounded text-center cursor-pointer snap-start text-[11px] font-mono tabular-nums',
								isCurrent
									? 'bg-flipper-orange text-black shadow-[0_0_8px_rgba(255,130,0,0.5)]'
									: note.isRest
									? 'bg-black/30 text-flipper-orange/30 hover:bg-black/40'
									: 'bg-black/40 border border-flipper-dark-orange/30 text-flipper-orange/70 hover:text-flipper-orange hover:border-flipper-orange/50 hover:bg-flipper-dark-orange/20'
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
							{note.isRest ? (
								'—'
							) : (
								<>
									{note.note}
									{note.isSharp && (
										<span className={isCurrent ? '' : 'text-flipper-orange/50'}>#</span>
									)}
									{note.octave}
									{note.dots > 0 && (
										<span className={isCurrent ? '' : 'text-flipper-orange/50'}>
											{'·'.repeat(note.dots)}
										</span>
									)}
								</>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
};

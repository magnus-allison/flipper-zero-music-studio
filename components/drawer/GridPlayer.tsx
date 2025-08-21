import { type FC, useEffect, useRef } from 'react';
import { FMFData, calculateNoteDuration } from '@/utils/fmf';
import { playNote } from '@/utils/sound';
import { cn } from '@/utils/cn';
import { useFMFState } from '@/state/fmf';

interface Props {
	currentNoteIndex: number;
	setCurrentNoteIndex: (index: number) => void;
}

export const GridPlayer: FC<Props> = ({ currentNoteIndex, setCurrentNoteIndex }) => {
	const { data } = useFMFState();
	const total = data.notes.length;
	const containerRef = useRef<HTMLDivElement | null>(null);
	const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

	// Smoothly scroll the current note into view when it changes
	useEffect(() => {
		if (currentNoteIndex < 0 || currentNoteIndex >= total) return;
		const container = containerRef.current;
		const el = itemRefs.current[currentNoteIndex];
		if (!container || !el) return;
		const containerRect = container.getBoundingClientRect();
		const elRect = el.getBoundingClientRect();
		const offset = el.offsetLeft - container.offsetLeft;
		// Center the item horizontally within the container
		const target = offset - (containerRect.width - elRect.width) / 2;
		container.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
	}, [currentNoteIndex, total]);

	return (
		<div ref={containerRef} className='mt-2 overflow-x-auto'>
			<div className='grid grid-flow-col auto-cols-max gap-2 min-w-max pr-1'>
				{data.notes.map((note, index) => {
					const isCurrent = currentNoteIndex === index && total > 0;
					return (
						<div
							key={index}
							ref={(el) => {
								itemRefs.current[index] = el;
							}}
							className={cn(
								'w-10 p-1 rounded border text-center cursor-pointer transition-all',
								isCurrent
									? 'bg-flipper-orange text-black border-flipper-orange font-bold'
									: note.isRest
									? 'bg-[#2C1200] border-[#2C1200] text-gray-400'
									: 'bg-[#4F1900] border-flipper-orange/50 text-[#FF8200] hover:bg-[#FF8200]/20'
							)}
							onClick={() => {
								setCurrentNoteIndex(index);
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
							{!note.isRest && (
								<div className='text-xs opacity-60'>
									{Math.round(calculateNoteDuration(note, data.bpm) * 1000)}ms
								</div>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
};

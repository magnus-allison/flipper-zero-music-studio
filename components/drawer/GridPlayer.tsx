import { type FC } from 'react';
import { FMFData, calculateNoteDuration } from '@/utils/fmf';
import { playNote } from '@/utils/sound';
import { cn } from '@/utils/cn';

interface Props {
	data: FMFData;
	currentNoteIndex: number;
	setCurrentNoteIndex: (index: number) => void;
	bpm: number;
}

export const GridPlayer: FC<Props> = ({ data, currentNoteIndex, setCurrentNoteIndex, bpm }) => {
	return (
		<div>
			<div className='text-[#FF8200] mb-4 text-lg font-bold'>{data.notes.length} Notes</div>

			<div className='grid grid-cols-8 md:grid-cols-12 lg:grid-cols-16 xl:grid-cols-20 gap-2'>
				{data.notes.map((note, index) => (
					<div
						key={index}
						className={cn(
							'p-2 rounded border text-center cursor-pointer transition-all',
							currentNoteIndex === index
								? 'bg-[#FF8200] text-black border-[#FF8200] font-bold'
								: note.isRest
								? 'bg-[#2C1200] border-[#2C1200] text-gray-400'
								: 'bg-[#4F1900] border-[#FF8200]/50 text-[#FF8200] hover:bg-[#FF8200]/20'
						)}
						onClick={() => {
							setCurrentNoteIndex(index);
							if (!note.isRest) {
								const noteName = `${note.note}${note.isSharp ? '#' : ''}${note.octave}`;
								const noteDuration = calculateNoteDuration(note, bpm);
								playNote(noteName, noteDuration);
							}
						}}
					>
						<div className='text-xs opacity-60'>{index + 1}</div>
						<div className='font-mono text-sm'>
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
							<div className='text-xs opacity-60 mt-1'>
								{Math.round(calculateNoteDuration(note, bpm) * 1000)}ms
							</div>
						)}
					</div>
				))}
			</div>
		</div>
	);
};

import { type FC } from 'react';
import { FMFData } from '@/utils/fmf';

interface Props {
	data: FMFData;
	currentNoteIndex: number;
}

export const ProgressBar: FC<Props> = ({ data, currentNoteIndex }) => {
	return (
		<div>
			<div className='mb-3 p-2 bg-[#2C1200] border border-[#FF8200]/50 rounded-md text-[#FF8200] flex items-center gap-4'>
				<div className='text-sm'>
					Note {currentNoteIndex + 1} of {data.notes.length}
					{currentNoteIndex >= 0 && currentNoteIndex < data.notes.length && (
						<span className='ml-2 font-mono text-yellow-400'>
							{data.notes[currentNoteIndex].duration}
							{data.notes[currentNoteIndex].note}
							{data.notes[currentNoteIndex].isSharp ? '#' : ''}
							{data.notes[currentNoteIndex].octave}
							{'.'.repeat(data.notes[currentNoteIndex].dots)}
						</span>
					)}
				</div>
				<div className='flex-1 bg-[#0C0400] rounded-full h-2'>
					<div
						className='bg-[#FF8200] h-2 rounded-full transition-all duration-100'
						style={{ width: `${((currentNoteIndex + 1) / data.notes.length) * 100}%` }}
					/>
				</div>
			</div>
		</div>
	);
};

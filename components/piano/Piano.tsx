'use client';
import { type FC } from 'react';
import { playNote } from '../../utils/sound';
import { cn } from '@/utils/cn';

const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const blackNotes = ['C#', 'D#', 'F#', 'G#', 'A#'];

export const Piano: FC = () => {
	return (
		<div className='flex flex-col items-center p-2 bg-[#FE8A2B] border border-black'>
			<div className='relative flex'>
				{whiteNotes.map((note, i) => (
					<div
						key={i}
						className='w-6 h-20 border border-black bg-transparent hover:bg-gray-100 active:bg-gray-200 cursor-pointer'
						onClick={() => playNote(note)}
					></div>
				))}

				<div className='absolute top-0 left-0 h-12 flex'>
					<BlackKey offset='16px' onClick={() => playNote(blackNotes[0])} />
					<BlackKey offset='40px' onClick={() => playNote(blackNotes[1])} />
					<BlackKey offset='88px' onClick={() => playNote(blackNotes[2])} />
					<BlackKey offset='112px' onClick={() => playNote(blackNotes[3])} />
					<BlackKey offset='136px' onClick={() => playNote(blackNotes[4])} />
				</div>
			</div>
		</div>
	);
};

interface BlackKeyProps {
	offset: string;
	onClick: () => void;
}

const BlackKey: FC<BlackKeyProps> = ({ offset, onClick }) => (
	<div
		onClick={onClick}
		className={cn(
			`absolute w-4 h-12 bg-black hover:bg-gray-800 active:bg-gray-700 cursor-pointer`,
			`left-[${offset}]`
		)}
	/>
);

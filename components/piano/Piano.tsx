'use client';
import { type FC } from 'react';
import { playNote } from '../../utils/sound';
import { cn } from '@/utils/cn';

const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const blackNotes = ['C#', 'D#', 'F#', 'G#', 'A#'];

interface Props {
	className?: string;
}

export const Piano: FC<Props> = ({ className }) => {
	// Dimensions based on Tailwind defaults: w-6 = 1.5rem (24px), w-4 = 1rem (16px)
	const WHITE_W = 24;
	const BLACK_W = 16;
	// Black keys sit between these white key indices: C-D, D-E, F-G, G-A, A-B
	const blackAfterWhiteIdx = [0, 1, 3, 4, 5];

	return (
		<div className={cn('flex flex-col items-center p-2 bg-[#FE8A2B] border border-black', className)}>
			<div className='relative flex'>
				{whiteNotes.map((note, i) => (
					<div
						key={i}
						className='w-6 h-20 border border-black bg-transparent hover:bg-gray-100 active:bg-gray-200 cursor-pointer'
						onClick={() => playNote(note)}
					></div>
				))}

				{/* Black keys overlay */}
				<div className='absolute top-0 left-0 h-12 w-full'>
					{blackAfterWhiteIdx.map((whiteIdx, i) => {
						// Center the black key on the seam between whiteIdx and whiteIdx+1
						const left = (whiteIdx + 1) * WHITE_W - BLACK_W / 2;
						return <BlackKey key={i} offsetPx={left} onClick={() => playNote(blackNotes[i])} />;
					})}
				</div>
			</div>
		</div>
	);
};

interface BlackKeyProps {
	offsetPx: number;
	onClick: () => void;
}

const BlackKey: FC<BlackKeyProps> = ({ offsetPx, onClick }) => (
	<div
		onClick={onClick}
		className={cn('absolute z-10 w-4 h-12 bg-black hover:bg-gray-800 active:bg-gray-700 cursor-pointer')}
		style={{ left: `${offsetPx}px` }}
	/>
);

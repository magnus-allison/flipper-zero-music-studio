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
	// Relative layout
	const whiteCount = whiteNotes.length; // 7
	const whiteWidthPct = 100 / whiteCount; // ~14.2857%
	// Black keys sit between these white key indices: C-D, D-E, F-G, G-A, A-B
	const blackAfterWhiteIdx = [0, 1, 3, 4, 5];
	// Black key width as a fraction of white key width
	const blackWidthPct = whiteWidthPct * 0.6; // ~60% of white key width

	return (
		<div
			className={cn(
				'flex flex-col items-center p-1 border border-black w-[37.9%] h-[46.8%] rounded-md bg-[#FF8200]',
				className
			)}
		>
			<p>Music Player</p>
			<div className='w-full h-full px-6 pt-1'>
				<div className='relative w-full h-full'>
					<div className='flex w-full h-full'>
						{whiteNotes.map((note, i) => (
							<div
								key={i}
								className='h-[90%] border border-black bg-transparent hover:bg-gray-100 active:bg-gray-200 cursor-pointer flex-none box-border'
								style={{ width: `${whiteWidthPct}%` }}
								onClick={() => playNote(`${note}4`)}
							></div>
						))}
					</div>

					{/* Black keys overlay */}
					<div className='absolute inset-0 pointer-events-none'>
						{blackAfterWhiteIdx.map((whiteIdx, i) => {
							// Seam between whiteIdx and whiteIdx+1 in % of container width
							const seamPct = (whiteIdx + 1) * whiteWidthPct; // e.g., 14.2857%, 28.5714%, ...
							return (
								<BlackKey
									key={i}
									leftPct={seamPct}
									widthPct={blackWidthPct}
									onClick={() => playNote(`${blackNotes[i]}4`)}
								/>
							);
						})}
					</div>
				</div>
			</div>
		</div>
	);
};

interface BlackKeyProps {
	leftPct: number; // e.g., 14.2857
	widthPct: number;
	onClick: () => void;
}

const BlackKey: FC<BlackKeyProps> = ({ leftPct, widthPct, onClick }) => (
	<div
		onClick={onClick}
		className={cn(
			'absolute z-10 h-[60%] bg-black hover:bg-gray-800 active:bg-gray-700 cursor-pointer pointer-events-auto'
		)}
		style={{ left: `${leftPct}%`, width: `${widthPct}%`, transform: 'translateX(-50%)' }}
	/>
);

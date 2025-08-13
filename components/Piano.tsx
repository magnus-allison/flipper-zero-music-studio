'use client';
import { type FC } from 'react';
import { playNote } from '../utils/sound';
import { cn } from '@/utils/cn';

const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const blackNotes = ['C#', 'D#', 'F#', 'G#', 'A#'];

interface PianoProps {
	currentNote?: string; // Format: "C4", "F#5", etc.
}

export const Piano: FC<PianoProps> = ({ currentNote }) => {
	// Extract note name without octave for highlighting
	const currentNoteName = currentNote?.replace(/\d+$/, '');

	return (
		<div className='flex flex-col items-center p-2 bg-[#FE8A2B] border border-black'>
			<div className='relative flex'>
				{whiteNotes.map((note, i) => (
					<div
						key={i}
						className={cn(
							'w-6 h-20 border border-black cursor-pointer transition-colors duration-100',
							currentNoteName === note
								? 'bg-blue-200'
								: 'bg-transparent hover:bg-gray-100 active:bg-gray-200'
						)}
						onClick={() => playNote(`${note}4`)}
					></div>
				))}

				<div className='absolute top-0 left-0 h-12 flex'>
					<BlackKey
						offset='16px'
						isActive={currentNoteName === blackNotes[0]}
						onClick={() => playNote(`${blackNotes[0]}4`)}
					/>
					<BlackKey
						offset='40px'
						isActive={currentNoteName === blackNotes[1]}
						onClick={() => playNote(`${blackNotes[1]}4`)}
					/>
					<BlackKey
						offset='88px'
						isActive={currentNoteName === blackNotes[2]}
						onClick={() => playNote(`${blackNotes[2]}4`)}
					/>
					<BlackKey
						offset='112px'
						isActive={currentNoteName === blackNotes[3]}
						onClick={() => playNote(`${blackNotes[3]}4`)}
					/>
					<BlackKey
						offset='136px'
						isActive={currentNoteName === blackNotes[4]}
						onClick={() => playNote(`${blackNotes[4]}4`)}
					/>
				</div>
			</div>
		</div>
	);
};

interface BlackKeyProps {
	offset: string;
	isActive?: boolean;
	onClick: () => void;
}

const BlackKey: FC<BlackKeyProps> = ({ offset, isActive, onClick }) => (
	<div
		onClick={onClick}
		style={{ left: offset }}
		className={cn(
			'absolute w-4 h-12 cursor-pointer transition-colors duration-100',
			isActive ? 'bg-blue-800' : 'bg-black hover:bg-gray-800 active:bg-gray-700'
		)}
	/>
);

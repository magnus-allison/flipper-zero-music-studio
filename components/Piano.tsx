'use client';
import { type FC, useRef } from 'react';
import { playNote, initializeAudio } from '../utils/sound';
import { cn } from '@/utils/cn';

const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const blackNotes = ['C#', 'D#', 'F#', 'G#', 'A#'];

interface PianoProps {
	currentNote?: string; // Format: "C4", "F#5", etc.
}

export const Piano: FC<PianoProps> = ({ currentNote }) => {
	const audioInitialized = useRef(false);

	// Extract note name without octave for highlighting
	const currentNoteName = currentNote?.replace(/\d+$/, '');

	// Dimensions based on Tailwind defaults: w-6 = 24px, w-4 = 16px
	const WHITE_W = 24;
	const BLACK_W = 16;
	const blackAfterWhiteIdx = [0, 1, 3, 4, 5];

	const handleNoteClick = async (note: string) => {
		// Initialize audio on first interaction
		if (!audioInitialized.current) {
			await initializeAudio();
			audioInitialized.current = true;
		}
		playNote(note);
	};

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
						onClick={() => handleNoteClick(`${note}4`)}
					></div>
				))}

				<div className='absolute top-0 left-0 h-12 w-full'>
					{blackAfterWhiteIdx.map((whiteIdx, i) => {
						const left = (whiteIdx + 1) * WHITE_W - BLACK_W / 2;
						return (
							<BlackKey
								key={i}
								offsetPx={left}
								isActive={currentNoteName === blackNotes[i]}
								onClick={() => handleNoteClick(`${blackNotes[i]}4`)}
							/>
						);
					})}
				</div>
			</div>
		</div>
	);
};

interface BlackKeyProps {
	offsetPx: number;
	isActive?: boolean;
	onClick: () => void;
}

const BlackKey: FC<BlackKeyProps> = ({ offsetPx, isActive, onClick }) => (
	<div
		onClick={onClick}
		className={cn(
			'absolute z-10 w-4 h-12 cursor-pointer transition-colors duration-100',
			isActive ? 'bg-blue-800' : 'bg-black hover:bg-gray-800 active:bg-gray-700'
		)}
		style={{ left: `${offsetPx}px` }}
	/>
);

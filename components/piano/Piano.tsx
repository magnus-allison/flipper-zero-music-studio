'use client';
import { type FC, useMemo } from 'react';
import { playNote } from '../../utils/sound';
import { cn } from '@/utils/cn';
import { useFMFState } from '@/state/fmf';
import { flipperFontClass } from '@/utils/font';

const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const blackNotes = ['C#', 'D#', 'F#', 'G#', 'A#'];

interface Props {
	className?: string;
}

export const Piano: FC<Props> = ({ className }) => {
	const { data, currentNotes, currentStep } = useFMFState();
	const stepDuration = 60 / data!.bpm / 2;

	const activeNames = useMemo(() => {
		const names = new Set<string>();

		// Prioritize currentStep (manual click) over currentNotes (playback)
		if (data && currentStep >= 0 && currentStep < data.notes.length) {
			const note = data.notes[currentStep];
			if (!note.isRest) {
				const noteName = `${note.note}${note.isSharp ? '#' : ''}`;
				names.add(noteName);
			}
		} else {
			// Only use currentNotes if no specific step is selected
			for (const n of currentNotes) {
				const m = n.match(/^([A-G]#?)/);
				if (m) names.add(m[1]);
			}
		}

		return names;
	}, [currentNotes, data, currentStep]);

	const whiteWidth = 100 / whiteNotes.length;
	const blackAfterWhiteIdx = [0, 1, 3, 4, 5];
	const blackWidth = whiteWidth * 0.6;

	const isWhiteActive = (note: string) => activeNames.has(note);
	const isBlackActive = (note: string) => activeNames.has(note);

	return (
		<div
			className={cn(
				'flex flex-col items-center p-1 border border-black w-[37.9%] h-[46.8%] rounded-md bg-[#FF8200]',
				className
			)}
		>
			<p className={flipperFontClass}>Music Player</p>
			<div className='w-full h-full px-6 pt-1'>
				<div className='relative w-full h-full'>
					<div className='flex w-full h-full'>
						{whiteNotes.map((note, i) => (
							<Key
								key={i}
								left={(i + 0.5) * whiteWidth}
								width={whiteWidth}
								isActive={isWhiteActive(note)}
								onClick={() => playNote(`${note}4`, stepDuration)}
							/>
						))}
					</div>

					{/* Black keys overlay */}
					<div className='absolute inset-0 pointer-events-none'>
						{blackAfterWhiteIdx.map((whiteIdx, i) => {
							const offset = (whiteIdx + 1) * whiteWidth;
							return (
								<Key
									key={i}
									left={offset}
									width={blackWidth}
									isBlack
									isActive={isBlackActive(blackNotes[i])}
									onClick={() => playNote(`${blackNotes[i]}4`, stepDuration)}
								/>
							);
						})}
					</div>
				</div>
			</div>
		</div>
	);
};

interface KeyProps {
	width: number;
	left: number;
	onClick: () => void;
	isActive?: boolean;
	isBlack?: boolean;
}

const Key: FC<KeyProps> = ({ width, left, onClick, isActive, isBlack }) => (
	<div
		onClick={onClick}
		className={cn(
			'absolute h-[90%] bg-transparent z-10 cursor-pointer pointer-events-auto border box-border border-black hover:bg-gray-100 active:bg-gray-200',
			isBlack && 'h-[60%] bg-black hover:bg-gray-800 active:bg-gray-700',
			isActive && 'bg-[#C55D01]'
		)}
		style={{ left: `${left}%`, width: `${width}%`, transform: 'translateX(-50%)' }}
	/>
);

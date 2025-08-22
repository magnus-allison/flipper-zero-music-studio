'use client';
import { type FC, useMemo } from 'react';
import { playNote } from '../../utils/sound';
import { cn } from '@/utils/cn';
import { useFMFState } from '@/state/fmf';

const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const blackNotes = ['C#', 'D#', 'F#', 'G#', 'A#'];

interface Props {
	className?: string;
}

export const Piano: FC<Props> = ({ className }) => {
	const { currentNotes } = useFMFState();
	// Build a set of active note names without octave, e.g., "C#" from "C#4"
	const activeNames = useMemo(() => {
		const names = new Set<string>();
		for (const n of currentNotes) {
			const m = n.match(/^([A-G]#?)/);
			if (m) names.add(m[1]);
		}
		return names;
	}, [currentNotes]);
	// Relative layout
	const whiteCount = whiteNotes.length; // 7
	const whiteWidthPct = 100 / whiteCount; // ~14.2857%
	// Black keys sit between these white key indices: C-D, D-E, F-G, G-A, A-B
	const blackAfterWhiteIdx = [0, 1, 3, 4, 5];
	// Black key width as a fraction of white key width
	const blackWidthPct = whiteWidthPct * 0.6; // ~60% of white key width

	// Helpers to check if a visual key is active
	const isWhiteActive = (note: string) => activeNames.has(note);
	const isBlackActive = (note: string) => activeNames.has(note);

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
								className={cn(
									'h-[90%] border border-black bg-transparent hover:bg-gray-100 active:bg-gray-200 cursor-pointer flex-none box-border',
									isWhiteActive(note) && 'bg-white'
								)}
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
									active={isBlackActive(blackNotes[i])}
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
	active?: boolean;
}

const BlackKey: FC<BlackKeyProps> = ({ leftPct, widthPct, onClick, active }) => (
	<div
		onClick={onClick}
		className={cn(
			'absolute z-10 h-[60%] bg-black hover:bg-gray-800 active:bg-gray-700 cursor-pointer pointer-events-auto',
			active && 'bg-gray-300'
		)}
		style={{ left: `${leftPct}%`, width: `${widthPct}%`, transform: 'translateX(-50%)' }}
	/>
);

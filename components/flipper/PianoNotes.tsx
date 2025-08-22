import { type FC } from 'react';
import { playNote } from '../../utils/sound';

interface Props {
	// Add any props you need for the PianoNotes component
}

export const PianoNotes: FC<Props> = () => {
	const notes = [
		{ note: 'E', length: 8 },
		{ note: 'A', length: 8 },
		{ note: 'G', length: 8 },
		{ note: 'A', length: 8 }
	];

	const handleNoteClick = (note: string, length: number) => {
		playNote(note, length / 8); // Convert length to seconds (assuming length 8 = 1 second)
	};

	return (
		<div className='border border-black bg-white'>
			{notes.map((n, i) => (
				<div
					key={i}
					className='flex justify-between border-b border-black p-1 text-sm font-bold cursor-pointer hover:bg-gray-100 active:bg-gray-200'
					onClick={() => handleNoteClick(n.note, n.length)}
				>
					<span>{n.note}</span>
					<span>{n.length}</span>
				</div>
			))}
		</div>
	);
};

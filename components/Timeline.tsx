'use client';
import { type FC, useState, useEffect, useRef, useMemo } from 'react';
import { FMFData, calculateNoteDuration } from '../utils/fmf';
import { playNote } from '../utils/sound';
import { Piano } from './Piano';

interface Props {
	data: FMFData;
}

export const Timeline: FC<Props> = ({ data }) => {
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentNoteIndex, setCurrentNoteIndex] = useState(-1);
	const timeoutRef = useRef<NodeJS.Timeout | null>(null);
	const timelineRef = useRef<HTMLDivElement>(null);

	const totalDuration = useMemo(
		() => data.notes.reduce((sum, note) => sum + calculateNoteDuration(note, data.bpm), 0),
		[data.notes, data.bpm]
	);

	const playCurrentNote = (index: number) => {
		if (index >= data.notes.length) {
			setIsPlaying(false);
			setCurrentNoteIndex(-1);
			return;
		}

		const note = data.notes[index];
		setCurrentNoteIndex(index);

		if (!note.isRest) {
			const noteString = `${note.note}${note.isSharp ? '#' : ''}${note.octave}`;
			playNote(noteString, calculateNoteDuration(note, data.bpm));
		}

		timeoutRef.current = setTimeout(
			() => playCurrentNote(index + 1),
			calculateNoteDuration(note, data.bpm) * 1000
		);
	};

	const handlePlayPause = () => {
		if (isPlaying) {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
			setIsPlaying(false);
			setCurrentNoteIndex(-1);
		} else {
			setIsPlaying(true);
			playCurrentNote(0);
		}
	};

	useEffect(() => {
		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	const getCurrentNoteString = () => {
		if (currentNoteIndex === -1 || currentNoteIndex >= data.notes.length) return undefined;
		const note = data.notes[currentNoteIndex];
		if (note.isRest) return undefined;
		return `${note.note}${note.isSharp ? '#' : ''}${note.octave}`;
	};

	return (
		<div className='max-w-3xl mx-auto space-y-4'>
			<Piano currentNote={getCurrentNoteString()} />

			<div className='bg-white p-4 rounded-lg shadow-lg'>
				<div className='flex items-center justify-between mb-4'>
					<div className='flex items-center space-x-4'>
						<button
							onClick={handlePlayPause}
							className='px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800
								active:bg-gray-900 transition-colors font-medium'
						>
							{isPlaying ? 'Pause' : 'Play'}
						</button>
						<span className='text-sm font-medium text-gray-500'>BPM: {data.bpm}</span>
					</div>
				</div>

				<div
					ref={timelineRef}
					onClick={(e) => {
						const rect = e.currentTarget.getBoundingClientRect();
						const clickX = e.clientX - rect.left;
						const position = clickX / rect.width;

						let accumulated = 0;
						for (let i = 0; i < data.notes.length; i++) {
							accumulated += calculateNoteDuration(data.notes[i], data.bpm);
							if (accumulated / totalDuration >= position) {
								if (isPlaying) {
									if (timeoutRef.current) clearTimeout(timeoutRef.current);
									playCurrentNote(i);
								} else {
									setCurrentNoteIndex(i);
								}
								break;
							}
						}
					}}
					className='relative h-24 bg-gray-50 rounded-md overflow-hidden cursor-pointer'
				>
					{/* Playhead */}
					{currentNoteIndex >= 0 && (
						<div
							className='absolute top-0 h-full w-0.5 bg-red-500 z-20 transition-all duration-100'
							style={{
								left: `${
									(data.notes
										.slice(0, currentNoteIndex)
										.reduce((sum, n) => sum + calculateNoteDuration(n, data.bpm), 0) /
										totalDuration) *
									100
								}%`
							}}
						/>
					)}

					{/* Notes */}
					<div className='absolute top-0 left-0 w-full h-full'>
						{data.notes.map((note, index) => {
							const previousDuration = data.notes
								.slice(0, index)
								.reduce((sum, n) => sum + calculateNoteDuration(n, data.bpm), 0);

							const noteDuration = calculateNoteDuration(note, data.bpm);
							const leftPosition = (previousDuration / totalDuration) * 100;
							const width = (noteDuration / totalDuration) * 100;

							return (
								<div
									key={index}
									style={{
										left: `${leftPosition}%`,
										width: `${width}%`
									}}
									className={`absolute h-full flex items-center justify-center
										border-r border-gray-200 transition-colors duration-150
										${
											currentNoteIndex === index
												? 'bg-blue-200'
												: note.isRest
												? 'bg-gray-100 hover:bg-gray-200'
												: 'bg-white hover:bg-gray-50'
										}`}
								>
									<div className='text-xs font-medium truncate px-1'>
										{note.isRest
											? 'Rest'
											: `${note.note}${note.isSharp ? '#' : ''}${note.octave}`}
									</div>
								</div>
							);
						})}
					</div>
				</div>
			</div>
		</div>
	);
};

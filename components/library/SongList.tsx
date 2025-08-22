'use client';
import { type FC } from 'react';
import { SongMetadata, useLibraryStore } from '@/state/library';
import { useFMFState } from '@/state/fmf';
import { loadFMF } from '@/app/actions/loadFMF';
import Image from 'next/image';

interface Props {
	songs: SongMetadata[];
	selectedSong: string | null;
	onSelectSong: (songId: string) => void;
}

const formatTimeAgo = (date: Date): string => {
	const now = new Date();
	const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

	if (diffInSeconds < 60) return 'just now';
	if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
	if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
	if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;

	return date.toLocaleDateString();
};

export const SongList: FC<Props> = ({ songs, selectedSong, onSelectSong }) => {
	const { toggleFavorite, addToRecent } = useLibraryStore();
	const { setFMFData } = useFMFState();

	const handlePlaySong = async (song: SongMetadata) => {
		try {
			const data = await loadFMF(song.filename);
			setFMFData(data);
			addToRecent(song.filename);
		} catch (error) {
			console.error('Failed to load song:', error);
		}
	};

	const formatDuration = (seconds?: number) => {
		if (!seconds) return '--:--';
		const minutes = Math.floor(seconds / 60);
		const remainingSeconds = seconds % 60;
		return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
	};

	return (
		<div className='space-y-2'>
			{songs.map((song) => (
				<div
					key={song.id}
					className={`p-4 border rounded-lg cursor-pointer transition-colors hover:bg-gray-50 ${
						selectedSong === song.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
					}`}
					onClick={() => onSelectSong(song.id)}
				>
					<div className='flex items-center justify-between'>
						<div className='flex-1 min-w-0'>
							{/* Title and Composer */}
							<div className='flex items-center gap-2 mb-1'>
								<h3 className='font-medium text-gray-900 truncate'>{song.title}</h3>
								{song.isFavorite && (
									<svg
										className='w-4 h-4 text-yellow-500 flex-shrink-0'
										fill='currentColor'
										viewBox='0 0 20 20'
									>
										<path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.922-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
									</svg>
								)}
							</div>

							{song.composer && (
								<p className='text-sm text-gray-600 mb-1'>by {song.composer}</p>
							)}

							{/* Metadata */}
							<div className='flex items-center gap-4 text-xs text-gray-500'>
								{song.genre && (
									<span className='px-2 py-1 bg-gray-100 rounded'>{song.genre}</span>
								)}
								{song.bpm && <span>{song.bpm} BPM</span>}
								{song.duration && <span>{formatDuration(song.duration)}</span>}
								<span>{formatTimeAgo(new Date(song.updatedAt))}</span>
							</div>

							{/* Tags */}
							{song.tags.length > 0 && (
								<div className='flex gap-1 mt-2 flex-wrap'>
									{song.tags.map((tag) => (
										<span
											key={tag}
											className='px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded'
										>
											{tag}
										</span>
									))}
								</div>
							)}
						</div>

						{/* Actions */}
						<div className='flex items-center gap-2 ml-4'>
							<button
								onClick={(e) => {
									e.stopPropagation();
									handlePlaySong(song);
								}}
								className='p-2 text-gray-400 hover:text-blue-600 transition-colors'
								title='Play song'
							>
								<Image src='/assets/icons/play.svg' alt='Play' width={16} height={16} />
							</button>

							<button
								onClick={(e) => {
									e.stopPropagation();
									toggleFavorite(song.id);
								}}
								className={`p-2 transition-colors ${
									song.isFavorite
										? 'text-yellow-500 hover:text-yellow-600'
										: 'text-gray-400 hover:text-yellow-500'
								}`}
								title={song.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
							>
								<svg
									className='w-4 h-4'
									fill={song.isFavorite ? 'currentColor' : 'none'}
									stroke='currentColor'
									viewBox='0 0 24 24'
								>
									<path
										strokeLinecap='round'
										strokeLinejoin='round'
										strokeWidth={2}
										d='M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'
									/>
								</svg>
							</button>
						</div>
					</div>

					{/* Description */}
					{song.description && (
						<p className='text-sm text-gray-600 mt-2 line-clamp-2'>{song.description}</p>
					)}
				</div>
			))}
		</div>
	);
};

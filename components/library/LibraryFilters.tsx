'use client';
import { type FC } from 'react';
import { useLibraryStore } from '@/state/library';

export const LibraryFilters: FC = () => {
	const {
		selectedGenre,
		setSelectedGenre,
		sortBy,
		setSortBy,
		sortOrder,
		setSortOrder,
		showFavoritesOnly,
		toggleShowFavoritesOnly,
		getGenres
	} = useLibraryStore();

	const genres = getGenres();

	return (
		<div className='flex flex-wrap items-center gap-4'>
			{/* Genre Filter */}
			<div className='flex items-center gap-2'>
				<label className='text-sm font-medium text-gray-700'>Genre:</label>
				<select
					value={selectedGenre}
					onChange={(e) => setSelectedGenre(e.target.value)}
					className='px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
				>
					<option value=''>All Genres</option>
					{genres.map((genre) => (
						<option key={genre} value={genre}>
							{genre}
						</option>
					))}
				</select>
			</div>

			{/* Sort By */}
			<div className='flex items-center gap-2'>
				<label className='text-sm font-medium text-gray-700'>Sort by:</label>
				<select
					value={sortBy}
					onChange={(e) => setSortBy(e.target.value as any)}
					className='px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
				>
					<option value='updatedAt'>Last Modified</option>
					<option value='createdAt'>Date Created</option>
					<option value='title'>Title</option>
					<option value='composer'>Composer</option>
					<option value='bpm'>BPM</option>
				</select>
			</div>

			{/* Sort Order */}
			<button
				onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
				className='flex items-center gap-1 px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
			>
				{sortOrder === 'asc' ? (
					<>
						<svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M7 11l5-5m0 0l5 5m-5-5v12'
							/>
						</svg>
						Ascending
					</>
				) : (
					<>
						<svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M17 13l-5 5m0 0l-5-5m5 5V6'
							/>
						</svg>
						Descending
					</>
				)}
			</button>

			{/* Favorites Filter */}
			<button
				onClick={toggleShowFavoritesOnly}
				className={`flex items-center gap-1 px-3 py-1 border rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
					showFavoritesOnly
						? 'bg-yellow-100 border-yellow-300 text-yellow-800'
						: 'border-gray-300 hover:bg-gray-50'
				}`}
			>
				<svg
					className={`w-4 h-4 ${showFavoritesOnly ? 'text-yellow-500' : 'text-gray-400'}`}
					fill={showFavoritesOnly ? 'currentColor' : 'none'}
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
				{showFavoritesOnly ? 'Favorites Only' : 'Show Favorites'}
			</button>
		</div>
	);
};

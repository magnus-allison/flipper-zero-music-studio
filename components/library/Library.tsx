'use client';
import { type FC, useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LibrarySearch } from './LibrarySearch';
import { LibraryFilters } from './LibraryFilters';
import { SongList } from './SongList';
import { SongEditor } from './SongEditor';
import { NewSongDialog } from './NewSongDialog';
import { ExportDialog } from './ExportDialog';
import { ImportDialog } from './ImportDialog';
import { useLibraryStore } from '@/state/library';
import { getAllSongs } from '@/app/actions/library';
import { useFMFState } from '@/state/fmf';
import Image from 'next/image';

export const Library: FC = () => {
	const { songs, setSongs, setLoading, isLoading, filteredSongs, getRecentSongs } = useLibraryStore();

	const { data: currentSong } = useFMFState();
	const [selectedSong, setSelectedSong] = useState<string | null>(null);
	const [showNewSong, setShowNewSong] = useState(false);
	const [showExport, setShowExport] = useState(false);
	const [showImport, setShowImport] = useState(false);
	const [activeTab, setActiveTab] = useState<'all' | 'recent' | 'favorites'>('all');

	// Load songs on mount
	useEffect(() => {
		const loadSongs = async () => {
			setLoading(true);
			try {
				const allSongs = await getAllSongs();
				setSongs(allSongs);
			} catch (error) {
				console.error('Failed to load songs:', error);
			} finally {
				setLoading(false);
			}
		};

		loadSongs();
	}, [setSongs, setLoading]);

	const handleTabChange = (tab: 'all' | 'recent' | 'favorites') => {
		setActiveTab(tab);
	};

	const getSongsForTab = () => {
		switch (activeTab) {
			case 'recent':
				return getRecentSongs();
			case 'favorites':
				return filteredSongs().filter((song) => song.isFavorite);
			default:
				return filteredSongs();
		}
	};

	const displaySongs = getSongsForTab();

	return (
		<div className='w-full max-w-6xl mx-auto'>
			<Card className='p-6'>
				{/* Header */}
				<div className='flex items-center justify-between mb-6'>
					<div className='flex items-center gap-3'>
						<Image src='/assets/icons/music.svg' alt='Library' width={24} height={24} />
						<h1 className='text-2xl font-bold'>Music Library</h1>
					</div>

					<div className='flex gap-2'>
						<Button
							onClick={() => setShowNewSong(true)}
							className='bg-green-600 hover:bg-green-700'
						>
							New Song
						</Button>
						<Button onClick={() => setShowImport(true)} className='bg-gray-600 hover:bg-gray-700'>
							Import
						</Button>
						<Button
							onClick={() => setShowExport(true)}
							disabled={!currentSong}
							className='bg-gray-600 hover:bg-gray-700'
						>
							Export
						</Button>
					</div>
				</div>

				{/* Search and Filters */}
				<div className='mb-6 space-y-4'>
					<LibrarySearch />
					<LibraryFilters />
				</div>

				{/* Tabs */}
				<div className='flex border-b border-gray-200 mb-4'>
					<button
						onClick={() => handleTabChange('all')}
						className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
							activeTab === 'all'
								? 'border-blue-500 text-blue-600'
								: 'border-transparent text-gray-500 hover:text-gray-700'
						}`}
					>
						All Songs ({songs.length})
					</button>
					<button
						onClick={() => handleTabChange('recent')}
						className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
							activeTab === 'recent'
								? 'border-blue-500 text-blue-600'
								: 'border-transparent text-gray-500 hover:text-gray-700'
						}`}
					>
						Recent ({getRecentSongs().length})
					</button>
					<button
						onClick={() => handleTabChange('favorites')}
						className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
							activeTab === 'favorites'
								? 'border-blue-500 text-blue-600'
								: 'border-transparent text-gray-500 hover:text-gray-700'
						}`}
					>
						Favorites ({songs.filter((s) => s.isFavorite).length})
					</button>
				</div>

				{/* Content */}
				{isLoading ? (
					<div className='flex items-center justify-center py-12'>
						<div className='text-gray-500'>Loading songs...</div>
					</div>
				) : displaySongs.length === 0 ? (
					<div className='flex flex-col items-center justify-center py-12 text-gray-500'>
						<Image
							src='/assets/icons/music.svg'
							alt='No songs'
							width={48}
							height={48}
							className='opacity-50 mb-4'
						/>
						<p className='text-lg mb-2'>
							{activeTab === 'favorites'
								? 'No favorite songs yet'
								: activeTab === 'recent'
								? 'No recent songs'
								: 'No songs found'}
						</p>
						<p className='text-sm'>
							{activeTab === 'all' &&
								'Create a new song or import an existing one to get started'}
						</p>
					</div>
				) : (
					<div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
						{/* Song List */}
						<div className='lg:col-span-2'>
							<SongList
								songs={displaySongs}
								selectedSong={selectedSong}
								onSelectSong={setSelectedSong}
							/>
						</div>

						{/* Song Editor */}
						<div className='lg:col-span-1'>
							{selectedSong && (
								<SongEditor songId={selectedSong} onClose={() => setSelectedSong(null)} />
							)}
						</div>
					</div>
				)}
			</Card>

			{/* Dialogs */}
			{showNewSong && (
				<NewSongDialog
					onClose={() => setShowNewSong(false)}
					onCreated={(songId: string) => {
						setSelectedSong(songId);
						setShowNewSong(false);
					}}
				/>
			)}

			{showExport && <ExportDialog onClose={() => setShowExport(false)} />}

			{showImport && (
				<ImportDialog
					onClose={() => setShowImport(false)}
					onImported={() => {
						// Refresh the library
						getAllSongs().then(setSongs);
					}}
				/>
			)}
		</div>
	);
};

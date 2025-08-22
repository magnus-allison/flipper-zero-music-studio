'use client';
import { type FC, useState, useEffect } from 'react';
import { SongMetadata, useLibraryStore } from '@/state/library';
import { updateSongMetadata, deleteSong } from '@/app/actions/library';
import { Button } from '@/components/ui/Button';

interface Props {
	songId: string;
	onClose: () => void;
}

export const SongEditor: FC<Props> = ({ songId, onClose }) => {
	const { songs, updateSong, deleteSong: deleteSongFromStore } = useLibraryStore();
	const song = songs.find((s) => s.id === songId);

	const [formData, setFormData] = useState<{
		title: string;
		composer: string;
		genre: string;
		description: string;
		tags: string;
	}>({
		title: '',
		composer: '',
		genre: '',
		description: '',
		tags: ''
	});

	const [isSaving, setIsSaving] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

	useEffect(() => {
		if (song) {
			setFormData({
				title: song.title,
				composer: song.composer || '',
				genre: song.genre || '',
				description: song.description || '',
				tags: song.tags.join(', ')
			});
		}
	}, [song]);

	if (!song) {
		return (
			<div className='p-4 border border-gray-200 rounded-lg'>
				<p className='text-gray-500'>Song not found</p>
			</div>
		);
	}

	const handleSave = async () => {
		setIsSaving(true);
		try {
			const updates = {
				title: formData.title.trim(),
				composer: formData.composer.trim() || undefined,
				genre: formData.genre.trim() || undefined,
				description: formData.description.trim() || undefined,
				tags: formData.tags
					.split(',')
					.map((tag) => tag.trim())
					.filter((tag) => tag.length > 0)
			};

			const updatedSong = await updateSongMetadata(song.id, updates);
			updateSong(song.id, updatedSong);
		} catch (error) {
			console.error('Failed to update song:', error);
			alert('Failed to update song. Please try again.');
		} finally {
			setIsSaving(false);
		}
	};

	const handleDelete = async () => {
		setIsDeleting(true);
		try {
			await deleteSong(song.id);
			deleteSongFromStore(song.id);
			onClose();
		} catch (error) {
			console.error('Failed to delete song:', error);
			alert('Failed to delete song. Please try again.');
		} finally {
			setIsDeleting(false);
		}
	};

	const isDemo = song.id.startsWith('demo-');
	const hasChanges =
		formData.title !== song.title ||
		formData.composer !== (song.composer || '') ||
		formData.genre !== (song.genre || '') ||
		formData.description !== (song.description || '') ||
		formData.tags !== song.tags.join(', ');

	return (
		<div className='p-4 border border-gray-200 rounded-lg space-y-4'>
			<div className='flex items-center justify-between'>
				<h3 className='text-lg font-semibold'>Edit Song</h3>
				<button onClick={onClose} className='text-gray-400 hover:text-gray-600'>
					<svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
						<path
							strokeLinecap='round'
							strokeLinejoin='round'
							strokeWidth={2}
							d='M6 18L18 6M6 6l12 12'
						/>
					</svg>
				</button>
			</div>

			{isDemo && (
				<div className='p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800'>
					This is a demo song and cannot be edited or deleted.
				</div>
			)}

			<div className='space-y-3'>
				{/* Title */}
				<div>
					<label className='block text-sm font-medium text-gray-700 mb-1'>Title *</label>
					<input
						type='text'
						value={formData.title}
						onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
						disabled={isDemo}
						className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100'
						placeholder='Song title'
					/>
				</div>

				{/* Composer */}
				<div>
					<label className='block text-sm font-medium text-gray-700 mb-1'>Composer</label>
					<input
						type='text'
						value={formData.composer}
						onChange={(e) => setFormData((prev) => ({ ...prev, composer: e.target.value }))}
						disabled={isDemo}
						className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100'
						placeholder='Composer name'
					/>
				</div>

				{/* Genre */}
				<div>
					<label className='block text-sm font-medium text-gray-700 mb-1'>Genre</label>
					<input
						type='text'
						value={formData.genre}
						onChange={(e) => setFormData((prev) => ({ ...prev, genre: e.target.value }))}
						disabled={isDemo}
						className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100'
						placeholder='e.g., Classical, Pop, Jazz'
					/>
				</div>

				{/* Description */}
				<div>
					<label className='block text-sm font-medium text-gray-700 mb-1'>Description</label>
					<textarea
						value={formData.description}
						onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
						disabled={isDemo}
						rows={3}
						className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 resize-none'
						placeholder='Song description or notes'
					/>
				</div>

				{/* Tags */}
				<div>
					<label className='block text-sm font-medium text-gray-700 mb-1'>Tags</label>
					<input
						type='text'
						value={formData.tags}
						onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
						disabled={isDemo}
						className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100'
						placeholder='comma, separated, tags'
					/>
					<p className='text-xs text-gray-500 mt-1'>Separate tags with commas</p>
				</div>
			</div>

			{/* Song Info */}
			<div className='pt-3 border-t border-gray-200 text-sm text-gray-600 space-y-1'>
				<div>Filename: {song.filename}</div>
				{song.bpm && <div>BPM: {song.bpm}</div>}
				{song.duration && (
					<div>
						Duration: {Math.floor(song.duration / 60)}:
						{(song.duration % 60).toString().padStart(2, '0')}
					</div>
				)}
				<div>Created: {new Date(song.createdAt).toLocaleDateString()}</div>
				<div>Modified: {new Date(song.updatedAt).toLocaleDateString()}</div>
			</div>

			{/* Actions */}
			{!isDemo && (
				<div className='flex gap-2 pt-3 border-t border-gray-200'>
					<Button
						onClick={handleSave}
						disabled={!hasChanges || isSaving || !formData.title.trim()}
						className='flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300'
					>
						{isSaving ? 'Saving...' : 'Save Changes'}
					</Button>

					<Button
						onClick={() => setShowDeleteConfirm(true)}
						disabled={isDeleting}
						className='bg-red-600 hover:bg-red-700'
					>
						Delete
					</Button>
				</div>
			)}

			{/* Delete Confirmation */}
			{showDeleteConfirm && (
				<div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
					<div className='bg-white p-6 rounded-lg max-w-md mx-4'>
						<h4 className='text-lg font-semibold mb-2'>Delete Song</h4>
						<p className='text-gray-600 mb-4'>
							Are you sure you want to delete "{song.title}"? This action cannot be undone.
						</p>
						<div className='flex gap-2'>
							<Button
								onClick={handleDelete}
								disabled={isDeleting}
								className='flex-1 bg-red-600 hover:bg-red-700'
							>
								{isDeleting ? 'Deleting...' : 'Delete'}
							</Button>
							<Button
								onClick={() => setShowDeleteConfirm(false)}
								className='flex-1 bg-gray-300 hover:bg-gray-400'
							>
								Cancel
							</Button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

'use client';
import { type FC, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { saveSong } from '@/app/actions/library';
import { useLibraryStore } from '@/state/library';
import { useFMFState } from '@/state/fmf';
import { FMFData } from '@/utils/fmf';

interface Props {
	onClose: () => void;
	onCreated: (songId: string) => void;
}

export const NewSongDialog: FC<Props> = ({ onClose, onCreated }) => {
	const { addSong } = useLibraryStore();
	const { data: currentFMF } = useFMFState();

	const [formData, setFormData] = useState({
		filename: '',
		title: '',
		composer: '',
		genre: '',
		description: '',
		tags: '',
		bpm: 120,
		duration: 4,
		octave: 4
	});

	const [isSaving, setIsSaving] = useState(false);
	const [useCurrentSong, setUseCurrentSong] = useState(false);

	const handleSave = async () => {
		setIsSaving(true);
		try {
			// Create FMF data
			const fmfData: FMFData =
				useCurrentSong && currentFMF
					? {
							...currentFMF
					  }
					: {
							version: 0,
							bpm: formData.bpm,
							duration: formData.duration,
							octave: formData.octave,
							notes: []
					  };

			// Create metadata
			const metadata = {
				title: formData.title.trim(),
				composer: formData.composer.trim() || undefined,
				genre: formData.genre.trim() || undefined,
				description: formData.description.trim() || undefined,
				tags: formData.tags
					.split(',')
					.map((tag) => tag.trim())
					.filter((tag) => tag.length > 0),
				isFavorite: false
			};

			// Save song
			const savedSong = await saveSong(formData.filename, fmfData, metadata);
			addSong(savedSong);
			onCreated(savedSong.id);
		} catch (error) {
			console.error('Failed to create song:', error);
			alert('Failed to create song. Please try again.');
		} finally {
			setIsSaving(false);
		}
	};

	const isValid = formData.filename.trim() && formData.title.trim();

	return (
		<div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
			<div className='bg-white p-6 rounded-lg max-w-2xl mx-4 w-full max-h-[90vh] overflow-y-auto'>
				<div className='flex items-center justify-between mb-6'>
					<h2 className='text-xl font-semibold'>Create New Song</h2>
					<button onClick={onClose} className='text-gray-400 hover:text-gray-600'>
						<svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M6 18L18 6M6 6l12 12'
							/>
						</svg>
					</button>
				</div>

				<div className='space-y-4'>
					{/* Use Current Song Option */}
					{currentFMF && (
						<div className='p-3 bg-blue-50 border border-blue-200 rounded'>
							<label className='flex items-center gap-2'>
								<input
									type='checkbox'
									checked={useCurrentSong}
									onChange={(e) => setUseCurrentSong(e.target.checked)}
									className='rounded'
								/>
								<span className='text-sm'>Use currently loaded song as template</span>
							</label>
						</div>
					)}

					<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
						{/* Filename */}
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>Filename *</label>
							<input
								type='text'
								value={formData.filename}
								onChange={(e) =>
									setFormData((prev) => ({ ...prev, filename: e.target.value }))
								}
								className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
								placeholder='my-song.fmf'
							/>
							<p className='text-xs text-gray-500 mt-1'>
								.fmf extension will be added automatically
							</p>
						</div>

						{/* Title */}
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>Title *</label>
							<input
								type='text'
								value={formData.title}
								onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
								className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
								placeholder='My Song'
							/>
						</div>

						{/* Composer */}
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>Composer</label>
							<input
								type='text'
								value={formData.composer}
								onChange={(e) =>
									setFormData((prev) => ({ ...prev, composer: e.target.value }))
								}
								className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
								placeholder='Your name'
							/>
						</div>

						{/* Genre */}
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>Genre</label>
							<input
								type='text'
								value={formData.genre}
								onChange={(e) => setFormData((prev) => ({ ...prev, genre: e.target.value }))}
								className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
								placeholder='e.g., Classical, Pop, Jazz'
							/>
						</div>
					</div>

					{/* Description */}
					<div>
						<label className='block text-sm font-medium text-gray-700 mb-1'>Description</label>
						<textarea
							value={formData.description}
							onChange={(e) =>
								setFormData((prev) => ({ ...prev, description: e.target.value }))
							}
							rows={3}
							className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none'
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
							className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
							placeholder='comma, separated, tags'
						/>
					</div>

					{/* Music Settings */}
					{!useCurrentSong && (
						<div className='border-t pt-4'>
							<h3 className='text-sm font-medium text-gray-700 mb-3'>Music Settings</h3>
							<div className='grid grid-cols-3 gap-4'>
								<div>
									<label className='block text-sm font-medium text-gray-700 mb-1'>
										BPM
									</label>
									<input
										type='number'
										value={formData.bpm}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												bpm: parseInt(e.target.value) || 120
											}))
										}
										min='60'
										max='200'
										className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
									/>
								</div>

								<div>
									<label className='block text-sm font-medium text-gray-700 mb-1'>
										Default Duration
									</label>
									<select
										value={formData.duration}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												duration: parseInt(e.target.value)
											}))
										}
										className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
									>
										<option value={1}>Whole Note</option>
										<option value={2}>Half Note</option>
										<option value={4}>Quarter Note</option>
										<option value={8}>Eighth Note</option>
									</select>
								</div>

								<div>
									<label className='block text-sm font-medium text-gray-700 mb-1'>
										Default Octave
									</label>
									<input
										type='number'
										value={formData.octave}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												octave: parseInt(e.target.value) || 4
											}))
										}
										min='1'
										max='8'
										className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
									/>
								</div>
							</div>
						</div>
					)}

					{/* Actions */}
					<div className='flex gap-3 pt-4 border-t'>
						<Button
							onClick={handleSave}
							disabled={!isValid || isSaving}
							className='flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300'
						>
							{isSaving ? 'Creating...' : 'Create Song'}
						</Button>
						<Button onClick={onClose} className='bg-gray-300 hover:bg-gray-400'>
							Cancel
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

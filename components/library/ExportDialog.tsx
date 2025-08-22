'use client';
import { type FC, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { exportSong } from '@/app/actions/library';
import { useFMFState } from '@/state/fmf';
import { useLibraryStore } from '@/state/library';
import { generateFMF } from '@/utils/fmf';

interface Props {
	onClose: () => void;
}

export const ExportDialog: FC<Props> = ({ onClose }) => {
	const { data: currentFMF } = useFMFState();
	const { songs } = useLibraryStore();
	const [isExporting, setIsExporting] = useState(false);
	const [exportedContent, setExportedContent] = useState<string | null>(null);

	// Find the current song in the library
	const currentSong = songs.find((song) => {
		// This is a simple heuristic - you might want to improve this
		return currentFMF && song.bpm === currentFMF.bpm;
	});

	const handleExportCurrent = async () => {
		if (!currentFMF) return;

		setIsExporting(true);
		try {
			const content = generateFMF(currentFMF);
			setExportedContent(content);
		} catch (error) {
			console.error('Failed to export song:', error);
			alert('Failed to export song. Please try again.');
		} finally {
			setIsExporting(false);
		}
	};

	const handleExportFromFile = async (filename: string) => {
		setIsExporting(true);
		try {
			const content = await exportSong(filename);
			setExportedContent(content);
		} catch (error) {
			console.error('Failed to export song:', error);
			alert('Failed to export song. Please try again.');
		} finally {
			setIsExporting(false);
		}
	};

	const handleDownload = () => {
		if (!exportedContent) return;

		const filename = currentSong?.filename || 'song.fmf';
		const blob = new Blob([exportedContent], { type: 'text/plain' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	const handleCopyToClipboard = async () => {
		if (!exportedContent) return;

		try {
			await navigator.clipboard.writeText(exportedContent);
			alert('FMF content copied to clipboard!');
		} catch (error) {
			console.error('Failed to copy to clipboard:', error);
			alert('Failed to copy to clipboard. Please try again.');
		}
	};

	return (
		<div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
			<div className='bg-white p-6 rounded-lg max-w-4xl mx-4 w-full max-h-[90vh] overflow-y-auto'>
				<div className='flex items-center justify-between mb-6'>
					<h2 className='text-xl font-semibold'>Export Song</h2>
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

				{!exportedContent ? (
					<div className='space-y-4'>
						{/* Export Current Song */}
						{currentFMF && (
							<div className='p-4 border border-gray-200 rounded-lg'>
								<h3 className='font-medium mb-2'>Export Currently Loaded Song</h3>
								<p className='text-sm text-gray-600 mb-3'>
									Export the song that's currently loaded in the editor.
									{currentSong && (
										<span className='block mt-1'>
											<strong>Title:</strong> {currentSong.title}
										</span>
									)}
								</p>
								<Button
									onClick={handleExportCurrent}
									disabled={isExporting}
									className='bg-blue-600 hover:bg-blue-700'
								>
									{isExporting ? 'Exporting...' : 'Export Current Song'}
								</Button>
							</div>
						)}

						{/* Export from Library */}
						<div className='p-4 border border-gray-200 rounded-lg'>
							<h3 className='font-medium mb-2'>Export from Library</h3>
							<p className='text-sm text-gray-600 mb-3'>
								Choose a song from your library to export.
							</p>
							<div className='max-h-60 overflow-y-auto space-y-2'>
								{songs.map((song) => (
									<div
										key={song.id}
										className='flex items-center justify-between p-2 border border-gray-100 rounded hover:bg-gray-50'
									>
										<div>
											<div className='font-medium'>{song.title}</div>
											{song.composer && (
												<div className='text-sm text-gray-600'>
													by {song.composer}
												</div>
											)}
											<div className='text-xs text-gray-500'>{song.filename}</div>
										</div>
										<Button
											onClick={() => handleExportFromFile(song.filename)}
											disabled={isExporting}
											className='bg-gray-600 hover:bg-gray-700 text-sm'
										>
											Export
										</Button>
									</div>
								))}
							</div>
						</div>
					</div>
				) : (
					<div className='space-y-4'>
						<div className='flex items-center justify-between'>
							<h3 className='font-medium'>FMF File Content</h3>
							<div className='flex gap-2'>
								<Button
									onClick={handleCopyToClipboard}
									className='bg-blue-600 hover:bg-blue-700'
								>
									Copy to Clipboard
								</Button>
								<Button onClick={handleDownload} className='bg-green-600 hover:bg-green-700'>
									Download File
								</Button>
								<Button
									onClick={() => setExportedContent(null)}
									className='bg-gray-300 hover:bg-gray-400'
								>
									Back
								</Button>
							</div>
						</div>

						<div className='bg-gray-50 p-4 rounded-lg'>
							<pre className='text-sm whitespace-pre-wrap font-mono overflow-x-auto'>
								{exportedContent}
							</pre>
						</div>

						<div className='text-sm text-gray-600'>
							<p>
								<strong>Instructions:</strong>
							</p>
							<ul className='list-disc list-inside mt-1 space-y-1'>
								<li>
									Click "Copy to Clipboard" to copy the FMF content for pasting elsewhere
								</li>
								<li>Click "Download File" to save as a .fmf file to your computer</li>
								<li>You can transfer this file to your Flipper Zero device</li>
							</ul>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

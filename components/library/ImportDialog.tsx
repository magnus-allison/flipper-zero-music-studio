'use client';
import { type FC, useState, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { importSong } from '@/app/actions/library';
import { parseFMF } from '@/utils/fmf';

interface Props {
	onClose: () => void;
	onImported: () => void;
}

export const ImportDialog: FC<Props> = ({ onClose, onImported }) => {
	const [importMethod, setImportMethod] = useState<'file' | 'text'>('file');
	const [textContent, setTextContent] = useState('');
	const [filename, setFilename] = useState('');
	const [isImporting, setIsImporting] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;

		setIsImporting(true);
		try {
			const content = await file.text();

			// Validate FMF format
			try {
				parseFMF(content);
			} catch (error) {
				throw new Error('Invalid FMF file format');
			}

			await importSong(file.name, content);
			onImported();
			onClose();
		} catch (error) {
			console.error('Failed to import file:', error);
			alert(`Failed to import file: ${error instanceof Error ? error.message : 'Unknown error'}`);
		} finally {
			setIsImporting(false);
		}
	};

	const handleTextImport = async () => {
		if (!textContent.trim() || !filename.trim()) return;

		setIsImporting(true);
		try {
			// Validate FMF format
			try {
				parseFMF(textContent);
			} catch (error) {
				throw new Error('Invalid FMF content format');
			}

			await importSong(filename, textContent);
			onImported();
			onClose();
		} catch (error) {
			console.error('Failed to import text:', error);
			alert(`Failed to import: ${error instanceof Error ? error.message : 'Unknown error'}`);
		} finally {
			setIsImporting(false);
		}
	};

	return (
		<div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
			<div className='bg-white p-6 rounded-lg max-w-2xl mx-4 w-full max-h-[90vh] overflow-y-auto'>
				<div className='flex items-center justify-between mb-6'>
					<h2 className='text-xl font-semibold'>Import Song</h2>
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

				{/* Import Method Selection */}
				<div className='mb-6'>
					<div className='flex border-b border-gray-200'>
						<button
							onClick={() => setImportMethod('file')}
							className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
								importMethod === 'file'
									? 'border-blue-500 text-blue-600'
									: 'border-transparent text-gray-500 hover:text-gray-700'
							}`}
						>
							Upload File
						</button>
						<button
							onClick={() => setImportMethod('text')}
							className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
								importMethod === 'text'
									? 'border-blue-500 text-blue-600'
									: 'border-transparent text-gray-500 hover:text-gray-700'
							}`}
						>
							Paste Text
						</button>
					</div>
				</div>

				{importMethod === 'file' ? (
					<div className='space-y-4'>
						<div className='border-2 border-dashed border-gray-300 rounded-lg p-8 text-center'>
							<svg
								className='mx-auto h-12 w-12 text-gray-400 mb-4'
								stroke='currentColor'
								fill='none'
								viewBox='0 0 48 48'
							>
								<path
									d='M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02'
									strokeWidth={2}
									strokeLinecap='round'
									strokeLinejoin='round'
								/>
							</svg>
							<div className='text-lg font-medium text-gray-900 mb-2'>
								Choose a FMF file to import
							</div>
							<div className='text-sm text-gray-600 mb-4'>
								Select a .fmf file from your computer
							</div>
							<input
								ref={fileInputRef}
								type='file'
								accept='.fmf'
								onChange={handleFileImport}
								disabled={isImporting}
								className='hidden'
							/>
							<Button
								onClick={() => fileInputRef.current?.click()}
								disabled={isImporting}
								className='bg-blue-600 hover:bg-blue-700'
							>
								{isImporting ? 'Importing...' : 'Select File'}
							</Button>
						</div>

						<div className='text-sm text-gray-600'>
							<p>
								<strong>Supported formats:</strong>
							</p>
							<ul className='list-disc list-inside mt-1'>
								<li>Flipper Music Format (.fmf) files</li>
								<li>Files must contain valid FMF syntax</li>
							</ul>
						</div>
					</div>
				) : (
					<div className='space-y-4'>
						{/* Filename Input */}
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>Filename *</label>
							<input
								type='text'
								value={filename}
								onChange={(e) => setFilename(e.target.value)}
								className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none'
								placeholder='song-name.fmf'
							/>
							<p className='text-xs text-gray-500 mt-1'>
								.fmf extension will be added automatically if not present
							</p>
						</div>

						{/* Text Content */}
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-1'>
								FMF Content *
							</label>
							<textarea
								value={textContent}
								onChange={(e) => setTextContent(e.target.value)}
								rows={12}
								className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono text-sm'
								placeholder={`Filetype: Flipper Music Format
Version: 0
BPM: 120
Duration: 4
Octave: 4
Notes: 8D., 8D, 4E, 4D, 4G, 2F#`}
							/>
						</div>

						{/* Import Button */}
						<Button
							onClick={handleTextImport}
							disabled={!textContent.trim() || !filename.trim() || isImporting}
							className='w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300'
						>
							{isImporting ? 'Importing...' : 'Import Song'}
						</Button>

						<div className='text-sm text-gray-600'>
							<p>
								<strong>FMF Format Example:</strong>
							</p>
							<pre className='bg-gray-50 p-2 rounded mt-1 text-xs font-mono overflow-x-auto'>
								{`Filetype: Flipper Music Format
Version: 0
BPM: 120
Duration: 4
Octave: 4
Notes: 8D., 8D, 4E, 4D, 4G, 2F#`}
							</pre>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

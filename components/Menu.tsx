'use client';
import { type FC, useState } from 'react';
import { cn } from '@/utils/cn';

interface Props {
	files?: string[];
}

export const Menu: FC<Props> = ({ files = [] }) => {
	const [isOpen, setIsOpen] = useState(false);
	const fileCount = files.length;

	return (
		<>
			{/* Hamburger Button */}
			<button
				onClick={() => setIsOpen(!isOpen)}
				className='p-0 bg-black transition-colors duration-200 rounded'
				aria-label={`Toggle file menu (${fileCount} ${fileCount === 1 ? 'file' : 'files'})`}
			>
				<div className='w-5 h-5 flex flex-col justify-center items-center'>
					<span
						className={cn(
							`block h-0.5 w-5 bg-flipper-orange transition-all duration-200 -translate-y-1`,
							isOpen && 'rotate-45 translate-y-0.5'
						)}
					/>
					<span
						className={cn(
							`block h-0.5 w-5 bg-flipper-orange transition-all duration-200 opacity-100`,
							isOpen && 'opacity-0'
						)}
					/>
					<span
						className={cn(
							`block h-0.5 w-5 bg-flipper-orange transition-all duration-200 translate-y-1`,
							isOpen && '-rotate-45 -translate-y-0.5'
						)}
					/>
				</div>
			</button>

			{/* FileList */}
			{/* {isOpen && <FileList files={files} />} */}
		</>
	);
};

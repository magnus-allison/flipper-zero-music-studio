'use client';
import { type FC, useState } from 'react';
import { FileList } from './FileList';

interface Props {
	files: string[];
}

export const Menu: FC<Props> = ({ files }) => {
	const [isOpen, setIsOpen] = useState(true);

	return (
		<div className='bg-black'>
			{/* Hamburger Button */}
			<button
				onClick={() => setIsOpen(!isOpen)}
				className='p-2 mb-4 bg-black transition-colors duration-200 rounded border-2 border-flipper-orange'
				aria-label='Toggle file list'
			>
				<div className='w-5 h-5 flex flex-col justify-center items-center'>
					<span
						className={`block h-0.5 w-5 bg-flipper-orange transition-all duration-200 ${
							isOpen ? 'rotate-45 translate-y-0.5' : '-translate-y-1'
						}`}
					/>
					<span
						className={`block h-0.5 w-5 bg-flipper-orange transition-all duration-200 ${
							isOpen ? 'opacity-0' : 'opacity-100'
						}`}
					/>
					<span
						className={`block h-0.5 w-5 bg-flipper-orange transition-all duration-200 ${
							isOpen ? '-rotate-45 -translate-y-0.5' : 'translate-y-1'
						}`}
					/>
				</div>
			</button>

			{/* FileList */}
			{isOpen && <FileList files={files} />}
		</div>
	);
};

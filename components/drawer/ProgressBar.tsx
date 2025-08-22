import { useFMFState } from '@/state/fmf';
import { type FC } from 'react';
import Image from 'next/image';
import { GridPlayer } from './GridPlayer';

export const ProgressBar: FC = () => {
	const { data, currentStep } = useFMFState();
	if (!data) return null;

	const stepMs = 120000 / (data.bpm / 2);
	const transitionMs = Math.max(80, Math.min(250, Math.round(stepMs * 0.7)));

	return (
		<div className='mb-3'>
			<div className='mb-3 p-2 bg-[#2C1200] border border-[#FF8200]/50 rounded-md flex items-center gap-4'>
				<div className='text-xs text-flipper-orange uppercase flex items-center gap-1'>
					<Image src='/assets/icons/music.svg' alt='Step' width={16} height={16} />
					{currentStep + 1} of {data.notes.length}
				</div>
				<div className='flex-1 bg-[#0C0400] rounded-full h-2'>
					<div
						className='bg-[#FF8200] h-2 rounded-full'
						style={{
							width: `${((currentStep + 1) / data.notes.length) * 100}%`,
							transition: `width ${transitionMs}ms linear`,
							willChange: 'width'
						}}
					/>
				</div>
			</div>
			<GridPlayer />
		</div>
	);
};

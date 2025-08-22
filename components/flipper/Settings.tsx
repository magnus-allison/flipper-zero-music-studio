'use client';
import { type FC } from 'react';
import { useFlipperStore } from '@/state/flipper';
import { flipperFontClass } from '@/utils/font';
import { cn } from '@/utils/cn';

export const Settings: FC = () => {
	const { RGBBackground, setRGBBackground } = useFlipperStore();

	return (
		<div className={cn('w-full h-full text-black font-mono text-sm overflow-y-auto', flipperFontClass)}>
			{/* Header */}
			<div className='text-left mb-1'>
				<div className={cn('text-3xl font-bold -mt-1')}>SETTINGS</div>
			</div>

			<div className='space-y-3'>
				<SettingItem
					name={'RGB Background'}
					onClick={() => setRGBBackground(!RGBBackground)}
					enabled={RGBBackground}
				/>
			</div>
			{/* Footer */}
			<div className='mt-4 text-center text-xs opacity-50 border-t border-black pt-3'>
				<div>Flipper Zero Music Studio v1.0</div>
				<div className='mt-1'>Built for creative minds 🎵</div>
			</div>
		</div>
	);
};

interface SettingItemProps {
	name: string;
	onClick: () => void;
	enabled?: boolean;
}

const SettingItem: FC<SettingItemProps> = ({ name, onClick, enabled }) => {
	return (
		<div className=''>
			<div className='flex items-center justify-between'>
				<span className='font-semibold text-xl'>{name}</span>
				<button
					onClick={onClick}
					className={cn('px-1 py-0 rounded text-xs border bg-transparent cursor-pointer')}
				>
					{enabled ? 'ON' : 'OFF'}
				</button>
			</div>
			<div className='text-md -mt-2 opacity-75'>Enable rainbow background effects</div>
		</div>
	);
};

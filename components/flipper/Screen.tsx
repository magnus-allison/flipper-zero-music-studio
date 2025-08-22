'use client';
import { useFlipperStore } from '@/state/flipper';
import { cn } from '@/utils/cn';
import type { FC, ReactNode } from 'react';

interface Props {
	children: ReactNode;
}

export const Screen: FC<Props> = ({ children }) => {
	const { RGBBackground } = useFlipperStore();
	return (
		<div
			className={cn(
				'absolute top-[14.1%] left-[24.7%] w-[37.9%] h-[46.8%] overflow-hidden rounded-lg p-1 bg-flipper-orange',
				RGBBackground && 'bg-animate-rainbow'
			)}
		>
			{children}
		</div>
	);
};

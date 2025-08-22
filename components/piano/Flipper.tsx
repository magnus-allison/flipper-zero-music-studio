'use client';
import { type FC } from 'react';
import Image from 'next/image';
import { Piano } from './Piano';
import { useFMFState } from '@/state/fmf';

interface Props {}

const size = 600;

export const Flipper: FC<Props> = () => {
	const { data } = useFMFState();

	return (
		<div className='relative inline-flex m-8'>
			<Image src='/assets/flipper.svg' alt='Flipper' width={size} height={size} />
			{data && <Piano className='absolute top-[14.1%] left-[24.7%] z-10' />}
		</div>
	);
};

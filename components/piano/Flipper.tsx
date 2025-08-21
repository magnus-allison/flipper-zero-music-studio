import { type FC } from 'react';
import Image from 'next/image';
import { Piano } from './Piano';

interface Props {}

const size = 600;

export const Flipper: FC<Props> = () => {
	return (
		<div className='relative inline-flex m-8'>
			<Image src='/assets/flipper.svg' alt='Flipper' width={size} height={size} />
			<Piano className='absolute top-[14.1%] left-[24.7%] z-10' />
		</div>
	);
};

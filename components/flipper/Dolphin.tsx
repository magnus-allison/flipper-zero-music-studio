import { type FC } from 'react';
import Image from 'next/image';

interface Props {}

export const Dolphin: FC<Props> = () => {
	return (
		<div className='flex flex-col items-center justify-center h-full'>
			<Image src='/assets/dolphin.svg' alt='Dolphin' width={200} height={200} />
		</div>
	);
};

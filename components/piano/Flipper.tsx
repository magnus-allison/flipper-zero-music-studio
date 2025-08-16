import { type FC } from 'react';
import Image from 'next/image';
import { Piano } from './Piano';

interface Props {}

const Flipper: FC<Props> = () => {
	return (
		<div className='relative inline-flex m-8'>
			<Image src='/assets/flipper.svg' alt='Flipper' width={760} height={760} />
			<Piano className='absolute top-[14%] left-[13.9%] z-10' />
		</div>
	);
};

export default Flipper;

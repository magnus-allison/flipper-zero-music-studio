import type { FC, ReactNode } from 'react';

interface Props {
	children: ReactNode;
}

export const Screen: FC<Props> = ({ children }) => (
	<div className='absolute top-[14.1%] left-[24.7%] w-[37.9%] h-[46.8%] overflow-hidden rounded-lg bg-flipper-orange p-1'>
		{children}
	</div>
);

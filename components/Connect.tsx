'use client';
import { type FC } from 'react';

interface Props {}

export const Connect: FC<Props> = () => {
	console.log(Date.now());
	return (
		<div className=''>
			<div className='q-avatar__content row flex-center overflow-hidden'>
				<i className='q-icon' aria-hidden='true' style={{ fontSize: 32 }}>
					<svg viewBox='0 0 24 24'>
						<use
							xlinkHref={`/assets/flipper-connect.svg?${Date.now()}#pause`}
							className='fill-flipper-orange stroke-flipper-orange s'
						/>
					</svg>
				</i>
			</div>
		</div>
	);
};

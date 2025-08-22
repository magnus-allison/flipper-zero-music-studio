'use client';
import { type FC, useState } from 'react';
import Image from 'next/image';
import { Controls } from './Controls';
import { Piano } from './Piano';
import { useFMFState } from '@/state/fmf';
import { Visualiser } from './Visualiser';
import { Screen } from './Screen';

interface Props {}

const size = 600;

export type FlipperScreen = 'Piano' | 'Visualizer' | 'Bubbles';

export const Flipper: FC<Props> = () => {
	const { data } = useFMFState();
	const [screen, setScreen] = useState<FlipperScreen>('Piano');

	if (!data) return null;

	return (
		<div className='relative inline-flex flex-col items-center'>
			<Controls onChange={setScreen} mode={screen} />
			<div className='relative m-2'>
				<Image src='/assets/flipper.svg' alt='Flipper' width={size} height={size} />
				<Screen>
					{screen === 'Piano' && <Piano />}
					{screen === 'Visualizer' && <Visualiser />}
				</Screen>
			</div>
		</div>
	);
};

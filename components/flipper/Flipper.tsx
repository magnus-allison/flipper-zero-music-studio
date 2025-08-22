'use client';
import { type FC, useState } from 'react';
import Image from 'next/image';
import { Controls } from './Controls';
import { Piano } from './Piano';
import { useFMFState } from '@/state/fmf';
import { Visualiser } from './Visualiser';
import { Screen } from './Screen';
import { Dolphin } from './Dolphin';
import { Settings } from './Settings';

interface Props {}

const size = 600;

export type FlipperScreen = 'Piano' | 'Visualizer' | 'Dolphin' | 'Settings';

export const Flipper: FC<Props> = () => {
	const { data } = useFMFState();
	const [screen, setScreen] = useState<FlipperScreen>('Visualizer');

	if (!data) return null;

	return (
		<div className='relative inline-flex flex-col items-center'>
			<div className='relative m-2'>
				<Image src='/assets/flipper.svg' alt='Flipper' width={size} height={size} />
				<Screen>
					{screen === 'Piano' && <Piano />}
					{screen === 'Visualizer' && <Visualiser />}
					{screen === 'Dolphin' && <Dolphin />}
					{screen === 'Settings' && <Settings />}
				</Screen>
			</div>
			<Controls onChange={setScreen} mode={screen} />
		</div>
	);
};

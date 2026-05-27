'use client';
import { type FC } from 'react';
import { Card } from '../ui/Card';
import { useFMFState } from '@/state/fmf';
import { useDrawerStore } from '@/state/drawer';
import { ResizeHandle } from './ResizeHandle';
import { Sequencer } from './Sequencer';

export const Drawer: FC = () => {
	const { height } = useDrawerStore();
	const { data } = useFMFState();

	return (
		<Card
			className='fixed bottom-0 left-0 right-0 mx-auto max-w-6xl overflow-hidden border-b-0 max-h-[90vh] rounded-b-none backdrop-blur-sm bg-black/80 z-50'
			style={{ height: `${height}px` }}
		>
			<ResizeHandle />
			{data && <Sequencer />}
		</Card>
	);
};

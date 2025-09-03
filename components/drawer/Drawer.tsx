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
			className='fixed inset-x-4 bottom-0 overflow-hidden z-40 border-b-0 max-h-[90vh] rounded-b-none h-0 backdrop-blur-sm bg-black/50'
			style={{ height: `${height}px` }}
		>
			<ResizeHandle />
			{data && <Sequencer />}
		</Card>
	);
};

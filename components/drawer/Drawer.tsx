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
			className='fixed inset-x-4 bottom-0 overflow-hidden z-40 border-b-0 h-[50vh] max-h-[90vh] rounded-b-none'
			style={{ height: `${height}px` }}
		>
			<ResizeHandle />
			{data && (
				<>
					<Sequencer />
				</>
			)}
		</Card>
	);
};

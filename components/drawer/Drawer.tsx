import { type FC } from 'react';
import { FMFData } from '@/utils/fmf';
import { Sequencer } from './Sequencer';
import { Visualiser } from './Visualiser';
import { Card } from '../ui/Card';

interface Props {
	fmfData: FMFData;
}

export const Drawer: FC<Props> = ({ fmfData }) => (
	<>
		<div className='w-full max-h-200 overflow-hidden relative'>
			<Visualiser />
		</div>
		<Card className='fixed inset-x-4 bottom-0 max-h-[50vh] overflow-hidden z-40 border-b-0'>
			<Sequencer data={fmfData} />
		</Card>
	</>
);

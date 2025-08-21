import { loadFMF } from '@/app/actions/loadFMF';
import { FMFData } from '@/utils/fmf';
import { Sequencer } from './Sequencer';
import { use } from 'react';
import { Visualiser } from './Visualiser';
import { Card } from '../ui/Card';

const Drawer = ({ fileName }: { fileName?: string }) => {
	const fmfData = use<FMFData>(loadFMF(fileName));

	return (
		<>
			<div className='w-full max-h-200 overflow-hidden relative'>
				<Visualiser />
			</div>
			<Card className='fixed inset-x-4 bottom-0 max-h-[50vh] overflow-hidden z-40 border-b-0'>
				<Sequencer data={fmfData} />
			</Card>
		</>
	);
};

export default Drawer;

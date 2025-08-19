import { loadFMF } from '@/app/actions/loadFMF';
import { FMFData } from '@/utils/fmf';
import { Sequencer } from './Sequencer';
import { use } from 'react';

const Drawer = () => {
	const fmfData = use<FMFData>(loadFMF());

	return (
		<div className='fixed inset-x-4 bottom-0 max-h-[50vh] overflow-hidden z-40 border-[#6E2700] border-4 border-b-0 p-4 rounded-t-xl shadow-lg flex flex-col'>
			<Sequencer data={fmfData} />
		</div>
	);
};

export default Drawer;

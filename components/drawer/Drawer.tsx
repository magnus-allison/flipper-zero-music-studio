import { Sequencer } from './Sequencer';
import { parseFMF } from '@/utils/fmf';
import { promises as fs } from 'fs';

const file = await fs.readFile(process.cwd() + '/Airwolf.fmf', 'utf8');
const fmfData = parseFMF(file);

const Drawer = () => {
	return (
		<div className='fixed inset-x-4 bottom-0 max-h-[50vh] overflow-hidden z-40 border-[#6E2700] border-4 border-b-0 p-4 rounded-t-xl shadow-lg flex flex-col'>
			<Sequencer data={fmfData} />
		</div>
	);
};

export default Drawer;

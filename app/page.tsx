import { Piano } from '@/components/piano/Piano';
import { PianoNotes } from '@/components/piano/PianoNotes';
import { TextArea } from '@/components/TextArea';
import { Sequencer } from '@/components/sequencer/Sequencer';
import { FMFData, parseFMF } from '@/utils/fmf';

import { promises as fs } from 'fs';
import Flipper from '@/components/piano/Flipper';

const file = await fs.readFile(process.cwd() + '/Airwolf.fmf', 'utf8');
const fmfData = parseFMF(file);

export default function Home() {
	return (
		<>
			<div className='w-full'>
				<div className='flex flex-col'>
					<Flipper />
				</div>
			</div>
			<Sequencer data={fmfData} />
		</>
	);
}

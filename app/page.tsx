import { Piano } from '@/components/piano/Piano';
import { PianoNotes } from '@/components/piano/PianoNotes';
import { TextArea } from '@/components/TextArea';
import { Timeline } from '@/components/Timeline';
import { FMFData, parseFMF } from '@/utils/fmf';

import { promises as fs } from 'fs';

const file = await fs.readFile(process.cwd() + '/Airwolf.fmf', 'utf8');
const fmfData = parseFMF(file);

export default function Home() {
	return (
		<div className='w-full p-8'>
			<Timeline data={fmfData} />
			<TextArea />
		</div>
	);
}

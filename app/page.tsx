import { Drawer } from '@/components/drawer/Drawer';
import { FileList } from '@/components/FileList';
import { Flipper } from '@/components/piano/Flipper';
import { Suspense } from 'react';
import { listFiles } from './actions/getFiles';
import { loadFMF } from './actions/loadFMF';

export default async function Home() {
	const files = await listFiles();
	const fmfData = await loadFMF('Blinding_Lights.fmf');

	return (
		<div className='w-full'>
			<div className='flex row'>
				<FileList files={files} />
				<div className='flex flex-col'>
					<Flipper />
				</div>
			</div>
			<Suspense>
				<Drawer fmfData={fmfData} />
			</Suspense>
		</div>
	);
}

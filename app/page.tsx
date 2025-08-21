import Drawer from '@/components/drawer/Drawer';
import { FileList } from '@/components/FileList';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import { listFiles } from './actions/getFiles';
import { Flipper } from '@/components/piano/Flipper';

export default async function Home() {
	const files = await listFiles();

	return (
		<div className='w-full'>
			<div className='flex row'>
				<FileList files={files} />
				<div className='flex flex-col'>
					<Flipper />
				</div>
			</div>
			<Suspense>
				<Drawer fileName='Blinding_Lights.fmf' />
			</Suspense>
		</div>
	);
}

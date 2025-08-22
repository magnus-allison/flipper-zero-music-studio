import { Drawer } from '@/components/drawer/Drawer';
import { FileList } from '@/components/FileList';
import { Flipper } from '@/components/flipper/Flipper';
import { Suspense } from 'react';
import { listFiles } from './actions/getFiles';
import { loadFMF } from './actions/loadFMF';
import { useFMFState } from '@/state/fmf';

export default async function Home() {
	const files = await listFiles();

	return (
		<div className='w-full'>
			<div className='flex'>
				<FileList files={files} />
				<div className='flex flex-col ml-auto items-end'>
					<Flipper />
				</div>
			</div>
			<Suspense>
				<Drawer />
			</Suspense>
		</div>
	);
}

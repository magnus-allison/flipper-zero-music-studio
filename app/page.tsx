import Drawer from '@/components/drawer/Drawer';
import FileList from '@/components/FileList';
import { Suspense } from 'react';

export default async function Home() {
	return (
		<div className='w-full'>
			<div className='flex flex-col'>{/* <Flipper /> */}</div>
			<FileList />
			<Suspense>
				<Drawer />
			</Suspense>
		</div>
	);
}

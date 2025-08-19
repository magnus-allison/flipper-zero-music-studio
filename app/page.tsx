import Drawer from '@/components/drawer/Drawer';
import { Suspense } from 'react';

export default async function Home() {
	return (
		<div className='w-full'>
			<div className='flex flex-col'>{/* <Flipper /> */}</div>
			<Suspense>
				<Drawer />
			</Suspense>
		</div>
	);
}

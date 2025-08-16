import Flipper from '@/components/piano/Flipper';
import Drawer from '@/components/drawer/Drawer';

export default function Home() {
	return (
		<div className='w-full'>
			<div className='flex flex-col'>
				<Flipper />
			</div>
			<Drawer />
		</div>
	);
}

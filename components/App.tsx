'use client';
import { type FC, useState } from 'react';
import { Drawer } from '@/components/drawer/Drawer';
import { FileList } from '@/components/FileList';
import { Flipper } from '@/components/flipper/Flipper';
import { Library } from '@/components/library';
import { Button } from '@/components/ui/Button';
import { Menu } from '@/components/Menu';
import { Help } from '@/components/Help';
import { Suspense } from 'react';
import Image from 'next/image';
import { Header } from './Header';
import { Convert } from './convert/Convert';

interface Props {
	files: string[];
}

export type ActiveView = 'Studio' | 'Library' | 'Help' | 'Convert';

export const App: FC<Props> = ({ files }) => {
	const [activeView, setActiveView] = useState<ActiveView>('Studio');

	return (
		<div className='w-full'>
			<Header activeView={activeView} setActiveView={setActiveView} />

			{/* Main Content */}
			<div className='p-4 bg-[#080808]'>
				{activeView === 'Studio' && (
					<div className='w-full'>
						<div className='flex'>
							<Menu files={files} />
							<div className='flex flex-col ml-auto items-end'>
								<Flipper />
							</div>
						</div>
						<Suspense>
							<Drawer />
						</Suspense>
					</div>
				)}
				{activeView === 'Library' && <Library />}
				{activeView === 'Convert' && <Convert />}
				{activeView === 'Help' && <Help />}
			</div>
		</div>
	);
};

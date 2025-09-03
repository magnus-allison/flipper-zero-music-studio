'use client';
import { type FC, useEffect, useState } from 'react';
import { Drawer } from '@/components/drawer/Drawer';
import { Flipper } from '@/components/flipper/Flipper';
import { Library } from '@/components/library';
import { Help } from '@/components/Help';
import { Header } from './Header';
import { Convert } from './convert/Convert';
import { useFMFState } from '@/state/fmf';
import { loadFMF } from '@/app/actions/loadFMF';
import { cn } from '@/utils/cn';

interface Props {
	files: string[];
}

export type ActiveView = 'Studio' | 'Library' | 'Help' | 'Convert';

export const App: FC<Props> = ({ files }) => {
	const [activeView, setActiveView] = useState<ActiveView>('Studio');

	const { setFMFData, isPlaying } = useFMFState();

	useEffect(() => {
		loadFMF('Airwolf.fmf').then((data) => {
			setFMFData(data);
		});
	}, [setFMFData]);

	return (
		<div className='w-full h-full bg-geometric-pattern'>
			{/* <Menu files={files} /> */}
			<Header activeView={activeView} setActiveView={setActiveView} />

			<div className={cn('p-4')}>
				{activeView === 'Studio' && (
					<div
						className={cn(
							'w-full rounded-2xl',
							// !isPlaying && 'bg-gradient-to-r from-transparent to-flipper-orange/12'
							// isPlaying && 'bg-radial from-flipper-orange/8 to-transparent'
							isPlaying && 'bg-radial-[at_right] from-flipper-orange/8 to-transparent'
						)}
					>
						<div className='flex'>
							{/* <Menu files={files} /> */}
							<div className='flex flex-col ml-auto items-end'>
								<Flipper />
							</div>
						</div>
						<Drawer />
					</div>
				)}
				{activeView === 'Library' && <Library />}
				{activeView === 'Convert' && <Convert />}
				{activeView === 'Help' && <Help />}
			</div>
		</div>
	);
};

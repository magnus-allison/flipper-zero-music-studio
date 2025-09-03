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

	const { setFMFData, isPlaying, playbackControls, currentStep } = useFMFState();

	useEffect(() => {
		loadFMF('Airwolf.fmf').then((data) => {
			setFMFData(data);
		});
	}, [setFMFData]);

	useEffect(() => {
		console.log('App - currentStep changed to:', currentStep);
	}, [currentStep]);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			// Only trigger if space is pressed and not focused on an input/textarea
			if (
				event.code === 'Space' &&
				event.target instanceof HTMLElement &&
				!['INPUT', 'TEXTAREA'].includes(event.target.tagName)
			) {
				event.preventDefault(); // Prevent page scroll

				console.log('Space key pressed - isPlaying:', isPlaying, 'currentStep:', currentStep);

				// Use the actual playback controls if available
				if (playbackControls.start && playbackControls.pause) {
					if (isPlaying) {
						console.log('Space pressed - calling pause()');
						playbackControls.pause();
					} else {
						console.log('Space pressed - calling start()');
						playbackControls.start();
					}
				}
			}
		};

		document.addEventListener('keydown', handleKeyDown);

		return () => {
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [isPlaying, playbackControls]);

	return (
		<div className='w-full h-full bg-geometric-pattern'>
			{/* <Menu files={files} /> */}
			<Header activeView={activeView} setActiveView={setActiveView} />

			<div className={cn('p-4')}>
				{activeView === 'Studio' && (
					<div
						className={cn(
							'w-full rounded-2xl',
							isPlaying && 'bg-radial-[at_right] from-flipper-orange/8 to-transparent'
						)}
					>
						<div className='flex'>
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

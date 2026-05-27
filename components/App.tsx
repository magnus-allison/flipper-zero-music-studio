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
import { useDrawerStore } from '@/state/drawer';

interface Props {
	files: string[];
}

export type ActiveView = 'Studio' | 'Library' | 'Help' | 'Convert';

export const App: FC<Props> = ({ files }) => {
	const [activeView, setActiveView] = useState<ActiveView>('Studio');

	const { setFMFData, isPlaying, playbackControls } = useFMFState();
	const { height: drawerHeight } = useDrawerStore();

	useEffect(() => {
		loadFMF('Airwolf.fmf').then((data) => {
			setFMFData(data);
		});
	}, [setFMFData]);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			// Only trigger if space is pressed and not focused on an input/textarea
			if (
				event.code === 'Space' &&
				event.target instanceof HTMLElement &&
				!['INPUT', 'TEXTAREA'].includes(event.target.tagName)
			) {
				event.preventDefault(); // Prevent page scroll

				// Use the actual playback controls if available
				if (playbackControls.start && playbackControls.pause) {
					if (isPlaying) {
						playbackControls.pause();
					} else {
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
		<div className='w-full h-screen overflow-hidden bg-geometric-pattern text-slate-100'>
			<Header activeView={activeView} setActiveView={setActiveView} files={files} />

			<main
				className='mx-auto max-w-6xl p-4 sm:p-6 space-y-6 overflow-auto'
				style={{
					height: 'calc(100vh - 72px)',
					paddingBottom: activeView === 'Studio' ? drawerHeight + 32 : 24
				}}
			>
				{activeView === 'Studio' && (
					<>
						<section
							className={cn(
								'w-full rounded-2xl border border-flipper-dark-orange/40 bg-[#0b0603]/80 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-sm',
								isPlaying && 'bg-radial-[at_right] from-flipper-orange/8 to-transparent'
							)}
						>
							<div className='flex flex-col gap-6 p-4 sm:p-6'>
								<div className='flex justify-end'>
									<Flipper />
								</div>
							</div>
						</section>
						<Drawer />
					</>
				)}
				{activeView === 'Library' && (
					<section className='rounded-2xl border border-flipper-dark-orange/40 bg-[#0b0603]/80 p-4 sm:p-6 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-sm'>
						<Library />
					</section>
				)}
				{activeView === 'Convert' && (
					<section className='rounded-2xl border border-flipper-dark-orange/40 bg-[#0b0603]/80 p-4 sm:p-6 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-sm'>
						<Convert />
					</section>
				)}
				{activeView === 'Help' && (
					<section className='rounded-2xl border border-flipper-dark-orange/40 bg-[#0b0603]/80 p-4 sm:p-6 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-sm'>
						<Help />
					</section>
				)}
			</main>
		</div>
	);
};

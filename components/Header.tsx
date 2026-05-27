import { type FC } from 'react';
import Image from 'next/image';
import { MiniButton } from './ui/Button';
import { ActiveView } from './App';
import { Card } from './ui/Card';
import { cn } from '@/utils/cn';
import { flipperFontClass } from '@/utils/font';
import { Menu } from './Menu';
import { Connect } from './Connect';

interface Props {
	activeView: ActiveView;
	setActiveView: (view: ActiveView) => void;
	files?: string[];
}

export const Header: FC<Props> = ({ activeView, setActiveView, files }) => {
	return (
		<header className='sticky top-0 z-20 backdrop-blur-md bg-black/70 border-b border-flipper-dark-orange/40 shadow-[0_12px_30px_-24px_rgba(0,0,0,0.9)]'>
			<div className='mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-4 py-3 sm:px-6'>
				<div className='flex items-center gap-6 sm:gap-10'>
					<Menu files={files} />
					<div className='flex items-center gap-3 sm:gap-4'>
						<Image src='/assets/flipper.svg' alt='Flipper Zero logo' width={32} height={32} />
						<h1 className={cn('text-3xl sm:text-4xl font-bold text-[#FD8A2C]', flipperFontClass)}>
							Flipper Music Studio.
						</h1>
					</div>
				</div>

				<div className='flex items-center gap-2 sm:gap-3'>
					<MiniButton onClick={() => setActiveView('Studio')} selected={activeView === 'Studio'}>
						Studio
					</MiniButton>
					<MiniButton onClick={() => setActiveView('Library')} selected={activeView === 'Library'}>
						Library
					</MiniButton>
					<MiniButton onClick={() => setActiveView('Convert')} selected={activeView === 'Convert'}>
						Convert
					</MiniButton>
					<MiniButton onClick={() => setActiveView('Help')} selected={activeView === 'Help'}>
						Help
					</MiniButton>
					<div className='h-10 w-10 rounded-md border border-flipper-dark-orange/60 bg-[#1b0b04]/70 grid place-items-center shadow-[0_8px_20px_-14px_rgba(0,0,0,0.9)]'>
						<Connect />
					</div>
				</div>
			</div>
			<div className='h-0.5 w-full bg-gradient-to-r from-flipper-orange to-flipper-dark-orange' />
		</header>
	);
};

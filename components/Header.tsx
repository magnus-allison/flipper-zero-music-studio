import { type FC } from 'react';
import Image from 'next/image';
import { MiniButton } from './ui/Button';
import { ActiveView } from './App';
import { Card } from './ui/Card';
import { cn } from '@/utils/cn';
import { flipperFontClass } from '@/utils/font';
import { Menu } from './Menu';

interface Props {
	activeView: ActiveView;
	setActiveView: (view: ActiveView) => void;
}

export const Header: FC<Props> = ({ activeView, setActiveView }) => {
	return (
		<>
			<div className='w-full flex items-center justify-between flex-row py-2 px-4 backdrop-blur-[2px]'>
				<div className='flex items-center gap-12'>
					<Menu />
					<div className='flex items-center gap-4'>
						<Image src='/assets/flipper.svg' alt='Flipper Zero' width={32} height={32} />
						<h1 className={cn('text-4xl font-bold text-[#FD8A2C]', flipperFontClass)}>
							Flipper Music Studio.
						</h1>
					</div>
				</div>

				<div className='flex gap-2'>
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
				</div>
			</div>
			<div className='w-full h-0.5 bg-gradient-to-r from-flipper-orange to-flipper-dark-orange'></div>
		</>
	);
};

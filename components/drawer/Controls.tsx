import { type FC, type ButtonHTMLAttributes } from 'react';
import Image from 'next/image';
import localFont from 'next/font/local';
import { cn } from '@/utils/cn';

const flipperFont = localFont({
	src: '../../public/fonts/haxrcorp-4089.otf',
	variable: '--font-flipper',
	display: 'swap'
});

interface Props {
	isPlaying: boolean;
	bpm: number;
	steps: number;
	expanded: boolean;
	zoom: number;
	loopStart: number | null;
	loopEnd: number | null;
	onPlayPause: () => void;
	onStop: () => void;
	onChangeBpm: (bpm: number) => void;
	onChangeSteps: (steps: number) => void;
	onToggleExpanded: () => void;
	onToggleFMF: () => void;
	onZoomIn: () => void;
	onZoomOut: () => void;
	onClearLoop: () => void;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	children: React.ReactNode;
	icon?: React.ReactNode;
}

const Button: FC<ButtonProps> = ({ children, icon, className, ...props }) => (
	<button
		{...props}
		className={cn(
			'border-2 text-[#FF8200] text-3xl border-[#FF8200] bg-[#4F1900] px-3 py-0.5 rounded-md cursor-pointer inline-flex items-center gap-2',
			'disabled:opacity-40 disabled:cursor-not-allowed uppercase',
			className
		)}
	>
		{icon && <span className='inline-flex items-center bg-pink-500'>{icon}</span>}
		{children}
	</button>
);

export const Controls: FC<Props> = ({
	isPlaying,
	bpm,
	steps,
	expanded,
	zoom,
	loopStart,
	loopEnd,
	onPlayPause,
	onStop,
	onChangeBpm,
	onChangeSteps,
	onToggleExpanded,
	onToggleFMF,
	onZoomIn,
	onZoomOut,
	onClearLoop
}) => {
	const hasLoop = loopStart !== null && loopEnd !== null;

	return (
		<div className={cn('flex items-center gap-3 mb-3 flex-wrap', flipperFont.className)}>
			<Button
				onClick={onPlayPause}
				icon={
					<>
						{!isPlaying && <Image src='/assets/play.svg' alt='' width={16} height={16} />}
						{isPlaying && <Image src='/assets/pause.svg' alt='' width={16} height={16} />}
					</>
				}
			>
				{isPlaying ? 'PAUSE' : 'PLAY'}
			</Button>
			<Button onClick={onStop} icon={<Image src='/assets/stop.svg' alt='' width={16} height={16} />}>
				STOP
			</Button>

			{hasLoop && (
				<div className='flex items-center gap-2'>
					<span className='text-lg text-yellow-400'>
						Loop: {loopStart! + 1}-{loopEnd! + 1}
					</span>
					<Button onClick={onClearLoop} className='px-2 py-1 text-xl'>
						✕
					</Button>
				</div>
			)}

			{!hasLoop && <span className='text-sm text-[#FF8200]/60'>Shift+drag steps to create loop</span>}
			<label className='text-2xl text-[#FF8200] flex items-center gap-2'>
				<span>BPM:</span>
				<input
					type='number'
					value={bpm}
					min={20}
					max={300}
					onChange={(e) => onChangeBpm(Number(e.target.value) || 60)}
					className='flp-input w-20'
				/>
			</label>
			<label className='text-2xl text-[#FF8200] flex items-center gap-2'>
				<span>Steps:</span>
				<input
					type='number'
					value={steps}
					min={1}
					max={128}
					onChange={(e) => onChangeSteps(Math.max(1, Number(e.target.value) || 16))}
					className='flp-input w-20'
				/>
			</label>
			<div className='flex items-center gap-1'>
				<span className='text-2xl text-[#FF8200]'>Zoom:</span>
				<Button onClick={onZoomOut} className='px-2 py-1 text-xl'>
					-
				</Button>
				<span className='text-lg text-[#FF8200] min-w-[3rem] text-center'>
					{Math.round(zoom * 100)}%
				</span>
				<Button onClick={onZoomIn} className='px-2 py-1 text-xl'>
					+
				</Button>
			</div>
			<Button onClick={onToggleFMF} className='px-3 py-1'>
				.FMF
			</Button>
			<Button
				onClick={onToggleExpanded}
				className='flp-btn px-3 py-1 ml-auto'
				icon={
					<>
						{!expanded && <Image src='/assets/arrow-up.svg' alt='' width={16} height={16} />}
						{expanded && <Image src='/assets/arrow-down.svg' alt='' width={16} height={16} />}
					</>
				}
			>
				{expanded ? 'Collapse' : 'Expand'}
			</Button>
		</div>
	);
};

export default Controls;

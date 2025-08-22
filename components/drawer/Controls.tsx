import { type FC, type ButtonHTMLAttributes } from 'react';
import Image from 'next/image';
import localFont from 'next/font/local';
import { cn } from '@/utils/cn';
import { Button } from '../ui/Button';
import { useFMFState } from '@/state/fmf';
import { useDrawerStore } from '@/state/drawer';

const flipperFont = localFont({
	src: '../../public/fonts/haxrcorp-4089.otf',
	variable: '--font-flipper',
	display: 'swap'
});

interface Props {
	isPlaying: boolean;
	steps: number;
	zoom: number;
	loopStart: number | null;
	loopEnd: number | null;
	onPlayPause: () => void;
	onStop: () => void;
	onChangeSteps: (steps: number) => void;
	onZoomIn: () => void;
	onZoomOut: () => void;
	onClearLoop: () => void;
}

export const Controls: FC<Props> = ({
	isPlaying,
	steps,
	zoom,
	loopStart,
	loopEnd,
	onPlayPause,
	onStop,
	onChangeSteps,
	onZoomIn,
	onZoomOut,
	onClearLoop
}) => {
	const hasLoop = loopStart !== null && loopEnd !== null;
	const { data } = useFMFState();
	const { height, setHeight } = useDrawerStore();
	if (!data) return null;

	const changeBPM = (bpm: number) => {
		if (isNaN(bpm)) return;
		useFMFState.getState().setFMFData({ ...data, bpm });
	};

	return (
		<div className={cn('flex items-center gap-3 mb-3 flex-wrap', flipperFont.className)}>
			<Button
				onClick={onPlayPause}
				icon={
					<>
						{!isPlaying && <Image src='/assets/icons/play.svg' alt='' width={16} height={16} />}
						{isPlaying && <Image src='/assets/icons/pause.svg' alt='' width={16} height={16} />}
					</>
				}
			>
				{isPlaying ? 'PAUSE' : 'PLAY'}
			</Button>
			<Button
				onClick={onStop}
				icon={<Image src='/assets/icons/stop.svg' alt='' width={16} height={16} />}
			>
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

			{!hasLoop && (
				<span className='text-sm text-flipper-orange/60'>Shift+drag steps to create loop</span>
			)}
			<label className='text-2xl text-flipper-orange flex items-center gap-2'>
				<span>BPM:</span>
				<input
					type='number'
					value={data.bpm}
					min={20}
					max={300}
					onChange={(e) => changeBPM(Number(e.target.value))}
					className='flp-input w-20'
				/>
			</label>
			<label className='text-2xl text-flipper-orange flex items-center gap-2'>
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
				<span className='text-2xl text-flipper-orange'>Zoom:</span>
				<Button onClick={onZoomOut} className='px-2 py-1 text-xl'>
					-
				</Button>
				<span className='text-lg text-flipper-orange min-w-[3rem] text-center'>
					{Math.round(zoom * 100)}%
				</span>
				<Button onClick={onZoomIn} className='px-2 py-1 text-xl'>
					+
				</Button>
			</div>
			{/* <Button onClick={onToggleFMF} className='px-3 py-1'>
				.FMF
			</Button> */}
			<Button
				onClick={() => setHeight(height > 120 ? 120 : 800)}
				className='flp-btn px-3 py-1 ml-auto'
				icon={
					<>
						{height >= 300 && <Image src='/assets/arrow-up.svg' alt='' width={16} height={16} />}
						{height < 300 && <Image src='/assets/arrow-down.svg' alt='' width={16} height={16} />}
					</>
				}
			>
				{height > 300 ? 'Collapse' : 'Expand'}
			</Button>
		</div>
	);
};

export default Controls;

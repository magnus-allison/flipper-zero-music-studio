import { type FC, type ButtonHTMLAttributes } from 'react';
import Image from 'next/image';
import { cn } from '@/utils/cn';
import { Button, MiniButton } from '../ui/Button';
import { useFMFState } from '@/state/fmf';
import { useDrawerStore } from '@/state/drawer';
import { flipperFontClass } from '@/utils/font';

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

const ControlGroup: FC<{ label: string; children: React.ReactNode; className?: string }> = ({
	label,
	children,
	className
}) => (
	<div className={cn('flex items-center gap-1.5', className)}>
		<span className='text-[10px] uppercase tracking-wider text-flipper-orange/40 font-sans'>{label}</span>
		{children}
	</div>
);

const CompactInput: FC<{
	value: number;
	min: number;
	max: number;
	step?: number;
	onChange: (val: number) => void;
}> = ({ value, min, max, step = 1, onChange }) => (
	<input
		type='number'
		value={value}
		min={min}
		max={max}
		step={step}
		onChange={(e) => onChange(Number(e.target.value))}
		className='w-12 bg-black/40 border border-flipper-dark-orange/40 rounded px-1.5 py-0.5 text-sm text-flipper-orange font-mono tabular-nums text-center focus:outline-none focus:border-flipper-orange/60 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'
	/>
);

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
	const changeDuration = (duration: number) => {
		if (!Number.isFinite(duration) || duration <= 0) return;
		const allowed = [1, 2, 4, 8, 16, 32, 64];
		const snap = allowed.reduce((prev, curr) =>
			Math.abs(curr - duration) < Math.abs(prev - duration) ? curr : prev
		);
		useFMFState.getState().setFMFData({ ...data, duration: snap });
	};

	return (
		<div className='flex items-center gap-2 mb-3 flex-wrap'>
			{/* Playback controls */}
			<div className='flex items-center gap-1'>
				<MiniButton onClick={onPlayPause} icon={isPlaying ? 'pause' : 'play'}>
					<span className='hidden sm:inline text-xs'>{isPlaying ? 'Pause' : 'Play'}</span>
				</MiniButton>
				<MiniButton
					onClick={onStop}
					icon={
						<svg viewBox='0 0 24 24' className='w-5 h-5 fill-flipper-orange'>
							<rect x='6' y='6' width='12' height='12' rx='1' />
						</svg>
					}
				>
					<span className='hidden sm:inline text-xs'>Stop</span>
				</MiniButton>
			</div>

			{/* Divider */}
			<div className='w-px h-5 bg-flipper-dark-orange/30 mx-1 hidden sm:block' />

			{/* Loop indicator */}
			{hasLoop && (
				<div className='flex items-center gap-1.5 px-2 py-0.5 bg-yellow-500/10 border border-yellow-500/30 rounded text-xs text-yellow-400'>
					<span className='font-mono'>
						{loopStart! + 1}–{loopEnd! + 1}
					</span>
					<button
						onClick={onClearLoop}
						className='hover:text-yellow-200 transition-colors text-sm leading-none'
					>
						×
					</button>
				</div>
			)}

			{/* Settings group */}
			<div className='flex items-center gap-3 flex-wrap'>
				<ControlGroup label='BPM'>
					<CompactInput value={data.bpm} min={20} max={300} onChange={changeBPM} />
				</ControlGroup>

				<ControlGroup label='Dur'>
					<CompactInput value={data.duration} min={1} max={64} onChange={changeDuration} />
				</ControlGroup>

				<ControlGroup label='Steps'>
					<CompactInput
						value={steps}
						min={1}
						max={128}
						onChange={(v) => onChangeSteps(Math.max(1, v || 16))}
					/>
				</ControlGroup>

				<ControlGroup label='Zoom'>
					<div className='flex items-center gap-0.5'>
						<button
							onClick={onZoomOut}
							className='w-5 h-5 flex items-center justify-center rounded bg-black/30 border border-flipper-dark-orange/30 text-flipper-orange/60 hover:text-flipper-orange hover:border-flipper-orange/50 transition-colors text-sm'
						>
							−
						</button>
						<span className='text-xs text-flipper-orange font-mono min-w-[2.5rem] text-center tabular-nums'>
							{Math.round(zoom * 100)}%
						</span>
						<button
							onClick={onZoomIn}
							className='w-5 h-5 flex items-center justify-center rounded bg-black/30 border border-flipper-dark-orange/30 text-flipper-orange/60 hover:text-flipper-orange hover:border-flipper-orange/50 transition-colors text-sm'
						>
							+
						</button>
					</div>
				</ControlGroup>
			</div>

			{/* Expand/Collapse - pushed to right */}
			<button
				onClick={() => setHeight(height > 120 ? 120 : 550)}
				className='ml-auto flex items-center gap-1 px-2 py-1 rounded bg-black/30 border border-flipper-dark-orange/30 text-flipper-orange/60 hover:text-flipper-orange hover:border-flipper-orange/50 transition-colors text-xs'
			>
				<Image
					src={height < 300 ? '/assets/arrow-up.svg' : '/assets/arrow-down.svg'}
					alt=''
					width={12}
					height={12}
					className='opacity-70'
				/>
				<span className='hidden lg:inline'>{height > 300 ? 'Collapse' : 'Expand'}</span>
			</button>
		</div>
	);
};

export default Controls;

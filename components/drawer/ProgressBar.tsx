import { useFMFState } from '@/state/fmf';
import { type FC, useMemo, useRef, useCallback } from 'react';
import { calculateNoteDuration } from '@/utils/fmf';
import { GridPlayer } from './GridPlayer';

export const ProgressBar: FC = () => {
	const { data, currentStep, setCurrentStep, isPlaying } = useFMFState();
	const trackRef = useRef<HTMLDivElement>(null);
	const isDragging = useRef(false);

	if (!data) return null;

	const transitionMs = useMemo(() => {
		if (isDragging.current) return 0;
		if (!data || currentStep < 0 || currentStep >= data.notes.length) return 100;
		const note = data.notes[currentStep];
		const ms = Math.max(50, Math.round(calculateNoteDuration(note, data.bpm) * 1000));
		return Math.min(2000, ms);
	}, [data, currentStep]);

	const progress =
		data.notes.length > 1 ? Math.max(0, Math.min(100, (currentStep / (data.notes.length - 1)) * 100)) : 0;

	const calculateStepFromPosition = useCallback(
		(clientX: number) => {
			if (!trackRef.current || !data) return;
			const rect = trackRef.current.getBoundingClientRect();
			const x = clientX - rect.left;
			const percentage = Math.max(0, Math.min(1, x / rect.width));
			const step = Math.round(percentage * (data.notes.length - 1));
			setCurrentStep(step);
		},
		[data, setCurrentStep]
	);

	const handleMouseDown = useCallback(
		(e: React.MouseEvent) => {
			isDragging.current = true;
			calculateStepFromPosition(e.clientX);

			const handleMouseMove = (e: MouseEvent) => {
				calculateStepFromPosition(e.clientX);
			};

			const handleMouseUp = () => {
				isDragging.current = false;
				document.removeEventListener('mousemove', handleMouseMove);
				document.removeEventListener('mouseup', handleMouseUp);
			};

			document.addEventListener('mousemove', handleMouseMove);
			document.addEventListener('mouseup', handleMouseUp);
		},
		[calculateStepFromPosition]
	);

	return (
		<div className='mb-3'>
			<div className='mb-2 px-2.5 py-1.5 bg-gradient-to-r from-[#1a0a00]/80 to-[#2C1200]/80 border border-flipper-dark-orange/40 rounded-md flex items-center gap-3'>
				{/* Step counter */}
				<div className='text-xs text-flipper-orange/80 font-mono tabular-nums min-w-[52px]'>
					{String(currentStep + 1).padStart(2, '0')}
					<span className='text-flipper-orange/30 mx-0.5'>/</span>
					{String(data.notes.length).padStart(2, '0')}
				</div>

				{/* Progress track */}
				<div
					ref={trackRef}
					className='flex-1 relative h-1.5 bg-black/50 rounded-full cursor-pointer group'
					onMouseDown={handleMouseDown}
				>
					{/* Progress fill */}
					<div className='absolute inset-0 rounded-full overflow-hidden'>
						<div
							className='h-full'
							style={{
								width: `${progress}%`,
								background: 'linear-gradient(90deg, #cc6600 0%, #FF8200 100%)',
								transition: isDragging.current ? 'none' : `width ${transitionMs}ms linear`,
								willChange: 'width'
							}}
						/>
					</div>
					{/* Thumb */}
					<div
						className='absolute top-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_3px_1px_rgba(255,130,0,0.4)] transition-transform origin-center'
						style={{
							left: `${progress}%`,
							transform: 'translate(-50%, -50%)',
							transition: isDragging.current
								? 'transform 0.1s'
								: `left ${transitionMs}ms linear, transform 0.1s`,
							willChange: 'left'
						}}
					/>
				</div>

				{/* Percentage */}
				<div className='text-[10px] text-flipper-orange/50 font-mono min-w-[28px] text-right tabular-nums'>
					{Math.round(progress)}%
				</div>
			</div>
			<GridPlayer />
		</div>
	);
};

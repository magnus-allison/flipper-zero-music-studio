'use client';
import { FC, useEffect, useRef, useState } from 'react';
import { useAmplitude } from '../drawer/hooks/useAmplitude';
import { flipperFontClass } from '@/utils/font';
import { cn } from '@/utils/cn';

type WaveType = 'sine' | 'bars' | 'spiral' | 'particles' | 'rings' | 'lightning' | 'frequency';

export const Visualiser: FC = () => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const amplitude = useAmplitude();
	const [waveType, setWaveType] = useState<WaveType>('sine');

	const waveTypes: WaveType[] = ['sine', 'bars', 'spiral', 'particles', 'rings', 'lightning', 'frequency'];
	const currentIndex = waveTypes.indexOf(waveType);

	const nextWave = () => {
		const nextIndex = (currentIndex + 1) % waveTypes.length;
		setWaveType(waveTypes[nextIndex]);
	};

	const prevWave = () => {
		const prevIndex = (currentIndex - 1 + waveTypes.length) % waveTypes.length;
		setWaveType(waveTypes[prevIndex]);
	};

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		let animationId: number;

		const resizeCanvas = () => {
			canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
			canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
		};

		resizeCanvas();
		window.addEventListener('resize', resizeCanvas);

		const drawSineWave = (ctx: CanvasRenderingContext2D, w: number, h: number, centerY: number) => {
			const amplifiedAmplitude = Math.min(Math.max(amplitude * 2.5, 0.1), 1); // Amplify by 2.5x with minimum
			const waveAmplitude = amplifiedAmplitude * (h / 3); // Increased from h/4 to h/3
			const frequency = 4;
			const phase = Date.now() * 0.01;

			ctx.strokeStyle = '#000';
			ctx.lineWidth = 2;
			ctx.beginPath();

			for (let x = 0; x < w; x++) {
				const y = centerY + Math.sin((x / w) * frequency * Math.PI * 2 + phase) * waveAmplitude;
				if (x === 0) {
					ctx.moveTo(x, y);
				} else {
					ctx.lineTo(x, y);
				}
			}
			ctx.stroke();
		};

		const drawBars = (ctx: CanvasRenderingContext2D, w: number, h: number, centerY: number) => {
			const barHeight = Math.min(Math.max(amplitude, 0), 1) * (h / 2);
			ctx.fillStyle = '#000';

			// Draw top bar filled
			ctx.fillRect(0, centerY - barHeight, w, barHeight);
			// Draw bottom bar filled
			ctx.fillRect(0, centerY, w, barHeight);
		};

		const drawSpiral = (ctx: CanvasRenderingContext2D, w: number, h: number, centerY: number) => {
			const centerX = w / 2;
			const maxRadius = Math.min(w, h) / 3;
			const spiralAmplitude = Math.min(Math.max(amplitude, 0), 1) * 20;
			const time = Date.now() * 0.005;

			ctx.strokeStyle = '#000';
			ctx.lineWidth = 2;
			ctx.beginPath();

			for (let angle = 0; angle < Math.PI * 8; angle += 0.1) {
				const radius =
					(angle / (Math.PI * 8)) * maxRadius + Math.sin(angle * 3 + time) * spiralAmplitude;
				const x = centerX + Math.cos(angle + time) * radius;
				const y = centerY + Math.sin(angle + time) * radius;

				if (angle === 0) {
					ctx.moveTo(x, y);
				} else {
					ctx.lineTo(x, y);
				}
			}
			ctx.stroke();
		};

		const drawParticles = (ctx: CanvasRenderingContext2D, w: number, h: number, centerY: number) => {
			const centerX = w / 2;
			const particleCount = 20;
			const time = Date.now() * 0.003;
			const energyRadius = (Math.min(Math.max(amplitude, 0.2), 1) * Math.min(w, h)) / 2.5; // Much larger

			ctx.fillStyle = '#000';

			for (let i = 0; i < particleCount; i++) {
				const angle = (i / particleCount) * Math.PI * 2 + time;
				const radius = energyRadius * (0.5 + Math.sin(time * 2 + i) * 0.5);
				const x = centerX + Math.cos(angle) * radius;
				const y = centerY + Math.sin(angle) * radius;
				const size = 4 + amplitude * 8; // Bigger particles

				ctx.beginPath();
				ctx.arc(x, y, size, 0, Math.PI * 2);
				ctx.fill();
			}
		};

		const drawRings = (ctx: CanvasRenderingContext2D, w: number, h: number, centerY: number) => {
			const centerX = w / 2;
			const maxRadius = Math.min(w, h) / 2.2; // Much larger
			const time = Date.now() * 0.002;
			const ringCount = 5;

			ctx.strokeStyle = '#000';
			ctx.lineWidth = 3; // Thicker lines

			for (let i = 0; i < ringCount; i++) {
				const baseRadius = (i + 1) * (maxRadius / ringCount);
				const pulseRadius = Math.max(5, baseRadius + Math.sin(time * 3 + i) * amplitude * 40); // Clamped to minimum 5px
				const alpha = 1 - (i / ringCount) * 0.7;

				ctx.globalAlpha = alpha;
				ctx.beginPath();
				ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2);
				ctx.stroke();
			}
			ctx.globalAlpha = 1;
		};

		const drawLightning = (ctx: CanvasRenderingContext2D, w: number, h: number, centerY: number) => {
			const time = Date.now() * 0.005;
			const intensity = Math.min(Math.max(amplitude, 0.1), 1);
			const streakCount = Math.floor(2 + intensity * 4);

			ctx.strokeStyle = '#000';
			ctx.lineWidth = 2;

			for (let i = 0; i < streakCount; i++) {
				// Random starting position
				const startX = (Math.sin(time + i * 2.5) * 0.5 + 0.5) * w;
				const startY = (Math.cos(time * 1.3 + i * 1.8) * 0.5 + 0.5) * h;

				// Random direction and length
				const angle = Math.sin(time * 2 + i) * Math.PI * 2;
				const streakLength = intensity * Math.min(w, h) * 0.3;

				ctx.beginPath();
				ctx.moveTo(startX, startY);

				let currentX = startX;
				let currentY = startY;
				const segments = 6;

				for (let j = 0; j < segments; j++) {
					const segmentLength = streakLength / segments;
					const randomOffset = Math.sin(time * 8 + i * 3 + j * 2) * 0.3;
					const segmentAngle = angle + randomOffset;

					currentX += Math.cos(segmentAngle) * segmentLength;
					currentY += Math.sin(segmentAngle) * segmentLength;
					ctx.lineTo(currentX, currentY);
				}
				ctx.stroke();
			}
		};

		const drawFrequency = (ctx: CanvasRenderingContext2D, w: number, h: number, centerY: number) => {
			const barCount = 12;
			const barWidth = w / barCount;
			const maxHeight = h * 0.8; // Increased max height
			const time = Date.now() * 0.003;

			ctx.fillStyle = '#000';

			for (let i = 0; i < barCount; i++) {
				// Simulate different frequency bands with varied responses
				const frequencyMultiplier = 1 + Math.sin(i * 0.5) * 0.3;
				const timeOffset = i * 0.2;
				const amplifiedAmplitude = Math.min(Math.max(amplitude * 3, 0.1), 1); // Amplify by 3x with minimum
				const barHeight =
					amplifiedAmplitude *
					maxHeight *
					frequencyMultiplier *
					(0.7 + Math.sin(time * 4 + timeOffset) * 0.3);

				const x = i * barWidth + barWidth * 0.1;
				const barWidthAdjusted = barWidth * 0.8;

				// Draw single bar growing upward from bottom of screen
				ctx.fillRect(x, h - barHeight, barWidthAdjusted, barHeight);
			}
		};

		const draw = () => {
			if (!ctx) return;
			const w = canvas.width;
			const h = canvas.height;
			const centerY = h / 2;

			// Clear background properly
			ctx.clearRect(0, 0, w, h);

			// Draw based on wave type
			switch (waveType) {
				case 'sine':
					drawSineWave(ctx, w, h, centerY);
					break;
				case 'bars':
					drawBars(ctx, w, h, centerY);
					break;
				case 'spiral':
					drawSpiral(ctx, w, h, centerY);
					break;
				case 'particles':
					drawParticles(ctx, w, h, centerY);
					break;
				case 'rings':
					drawRings(ctx, w, h, centerY);
					break;
				case 'lightning':
					drawLightning(ctx, w, h, centerY);
					break;
				case 'frequency':
					drawFrequency(ctx, w, h, centerY);
					break;
			}

			animationId = requestAnimationFrame(draw);
		};

		draw();

		return () => {
			cancelAnimationFrame(animationId);
			window.removeEventListener('resize', resizeCanvas);
		};
	}, [amplitude, waveType]);

	return (
		<div className='relative w-full h-full'>
			<canvas ref={canvasRef} className='w-full h-full block' />

			<div className='absolute bottom-2 left-0 right-0 flex items-center justify-center gap-3'>
				<Button onClick={prevWave}>‹</Button>

				<div className='flex gap-1'>
					{waveTypes.map((type, index) => (
						<button
							key={type}
							onClick={() => setWaveType(type)}
							className={cn(
								'w-1.5 h-1.5 rounded-full transition-colors border',
								index === currentIndex && 'bg-black'
							)}
						/>
					))}
				</div>

				<Button onClick={nextWave}>›</Button>
			</div>
		</div>
	);
};

const Button = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
	<button
		onClick={onClick}
		className={cn(
			'w-4 h-4 flex items-center justify-center rounded-full text-black text-4xl font-bold hover:bg-flipper-dark-orange/20 transition-colors cursor-pointer',
			flipperFontClass
		)}
	>
		{children}
	</button>
);

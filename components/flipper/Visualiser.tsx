// Simple bar visualiser using HTML5 Canvas and audio amplitude
'use client';
import { FC, useEffect, useRef } from 'react';
import { useAmplitude } from '../drawer/hooks/useAmplitude';

interface Props {
	/** Background color of canvas (CSS color) */
	backgroundColor?: string;
	/** Foreground bar color (CSS color) */
	barColor?: string;
}

export const Visualiser: FC<Props> = ({ backgroundColor = '#000000', barColor = '#FF8200' }) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const amplitude = useAmplitude();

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

		const draw = () => {
			if (!ctx) return;
			const w = canvas.width;
			const h = canvas.height;

			// Clear background
			ctx.fillStyle = backgroundColor;
			ctx.fillRect(0, 0, w, h);

			// Draw amplitude bar
			const barHeight = Math.min(Math.max(amplitude, 0), 1) * h;
			ctx.fillStyle = barColor;
			ctx.fillRect(0, h - barHeight, w, barHeight);

			animationId = requestAnimationFrame(draw);
		};

		draw();

		return () => {
			cancelAnimationFrame(animationId);
			window.removeEventListener('resize', resizeCanvas);
		};
	}, [amplitude, backgroundColor, barColor]);

	return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />;
};

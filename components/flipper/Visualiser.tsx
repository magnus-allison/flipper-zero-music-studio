'use client';
import { FC, useEffect, useRef } from 'react';
import { useAmplitude } from '../drawer/hooks/useAmplitude';

export const Visualiser: FC = () => {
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
			const centerY = h / 2;

			ctx.fillStyle = 'transparent';
			ctx.fillRect(0, 0, w, h);

			const barHeight = Math.min(Math.max(amplitude, 0), 1) * (h / 2);
			ctx.fillStyle = '#000';
			ctx.fillRect(0, centerY - barHeight, w, barHeight);
			ctx.fillRect(0, centerY, w, barHeight);

			animationId = requestAnimationFrame(draw);
		};

		draw();

		return () => {
			cancelAnimationFrame(animationId);
			window.removeEventListener('resize', resizeCanvas);
		};
	}, [amplitude]);

	return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />;
};

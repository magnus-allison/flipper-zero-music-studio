'use client';
import { useDrawerStore } from '@/state/drawer';
import { type FC, useCallback, useRef } from 'react';

const clamp = (val: number) => {
	const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
	const maxH = Math.max(200, Math.floor(vh * 0.9));
	const minH = 160;
	return Math.min(Math.max(minH, val), maxH);
};

export const ResizeHandle: FC = () => {
	const { height, setHeight } = useDrawerStore();
	const startYRef = useRef(0);
	const startHeightRef = useRef(0);
	const draggingRef = useRef(false);

	const onMove = useCallback(
		(clientY: number) => {
			if (!draggingRef.current) return;
			const delta = startYRef.current - clientY;
			setHeight(clamp(startHeightRef.current + delta));
		},
		[setHeight]
	);

	const handleMouseDown = (e: React.MouseEvent) => {
		draggingRef.current = true;
		startYRef.current = e.clientY;
		startHeightRef.current = height;
		const onMouseMove = (ev: MouseEvent) => onMove(ev.clientY);
		const onMouseUp = () => {
			draggingRef.current = false;
			window.removeEventListener('mousemove', onMouseMove);
			window.removeEventListener('mouseup', onMouseUp);
		};
		window.addEventListener('mousemove', onMouseMove);
		window.addEventListener('mouseup', onMouseUp);
	};

	return (
		<div
			className='absolute top-0 left-0 right-0 h-3 cursor-ns-resize flex items-center justify-center z-50'
			onMouseDown={handleMouseDown}
			role='separator'
			aria-orientation='vertical'
			aria-label='Resize drawer'
		>
			<div className='w-16 h-1 rounded-full bg-flipper-orange/60' />
		</div>
	);
};

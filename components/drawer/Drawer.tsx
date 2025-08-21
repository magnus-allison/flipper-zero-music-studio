'use client';
import { type FC, useCallback, useEffect, useRef, useState } from 'react';
import { Sequencer } from './Sequencer';
import { Visualiser } from './Visualiser';
import { Card } from '../ui/Card';
import { useFMFState } from '@/state/fmf';

export const Drawer: FC = () => {
	const [heightPx, setHeightPx] = useState<number>(0);
	const [maxHeightPx, setMaxHeightPx] = useState<number>(0);
	const startYRef = useRef<number>(0);
	const startHeightRef = useRef<number>(0);
	const draggingRef = useRef<boolean>(false);
	const { data } = useFMFState();

	// Initialize from localStorage and viewport
	useEffect(() => {
		const updateBounds = () => {
			const vh = window.innerHeight;
			const maxH = Math.max(200, Math.floor(vh * 0.9));
			setMaxHeightPx(maxH);
			setHeightPx((prev) => {
				let stored = prev;
				if (!prev) {
					const fromStorage = Number(localStorage.getItem('drawerHeightPx') || 0);
					stored = fromStorage || Math.floor(vh * 0.5);
				}
				return Math.min(Math.max(160, stored), maxH);
			});
		};
		updateBounds();
		window.addEventListener('resize', updateBounds);
		return () => window.removeEventListener('resize', updateBounds);
	}, []);

	// Persist
	useEffect(() => {
		if (heightPx > 0) localStorage.setItem('drawerHeightPx', String(heightPx));
	}, [heightPx]);

	const onMove = useCallback(
		(clientY: number) => {
			if (!draggingRef.current) return;
			const delta = startYRef.current - clientY; // dragging up increases height
			const next = Math.min(
				Math.max(160, startHeightRef.current + delta),
				maxHeightPx || startHeightRef.current + delta
			);
			setHeightPx(next);
		},
		[maxHeightPx]
	);

	const handleMouseDown = (e: React.MouseEvent) => {
		draggingRef.current = true;
		startYRef.current = e.clientY;
		startHeightRef.current = heightPx || Math.floor(window.innerHeight * 0.5);
		const onMouseMove = (ev: MouseEvent) => onMove(ev.clientY);
		const onMouseUp = () => {
			draggingRef.current = false;
			window.removeEventListener('mousemove', onMouseMove);
			window.removeEventListener('mouseup', onMouseUp);
		};
		window.addEventListener('mousemove', onMouseMove);
		window.addEventListener('mouseup', onMouseUp);
	};

	const handleTouchStart = (e: React.TouchEvent) => {
		if (e.touches.length !== 1) return;
		draggingRef.current = true;
		startYRef.current = e.touches[0].clientY;
		startHeightRef.current = heightPx || Math.floor(window.innerHeight * 0.5);
		const onTouchMove = (ev: TouchEvent) => onMove(ev.touches[0].clientY);
		const onTouchEnd = () => {
			draggingRef.current = false;
			window.removeEventListener('touchmove', onTouchMove);
			window.removeEventListener('touchend', onTouchEnd);
			window.removeEventListener('touchcancel', onTouchEnd);
		};
		window.addEventListener('touchmove', onTouchMove, { passive: false });
		window.addEventListener('touchend', onTouchEnd);
		window.addEventListener('touchcancel', onTouchEnd);
	};

	return (
		<>
			{/* <div className='w-full overflow-hidden relative'>
				<Visualiser />
			</div> */}
			<Card
				className='fixed inset-x-4 bottom-0 overflow-hidden z-40 border-b-0 h-[50vh] max-h-[90vh]'
				style={{
					height: heightPx ? `${heightPx}px` : undefined,
					maxHeight: maxHeightPx ? `${maxHeightPx}px` : undefined
				}}
			>
				{/* Resize handle */}
				<div
					className='absolute top-0 left-0 right-0 h-3 cursor-ns-resize flex items-center justify-center z-50'
					onMouseDown={handleMouseDown}
					onTouchStart={handleTouchStart}
					role='separator'
					aria-orientation='vertical'
					aria-label='Resize drawer'
				>
					<div className='w-16 h-1 rounded-full bg-flipper-orange/60' />
				</div>
				{data && (
					<Sequencer
						drawerHeightPx={
							heightPx ||
							Math.floor((typeof window !== 'undefined' ? window.innerHeight : 800) * 0.5)
						}
					/>
				)}
			</Card>
		</>
	);
};

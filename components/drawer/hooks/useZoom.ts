import { useRef, useState } from 'react';

export const useZoom = (initial = 1) => {
	const [zoom, setZoom] = useState(initial);
	const lastTouchDistance = useRef<number | null>(null);
	const initialZoom = useRef<number>(initial);

	const zoomIn = () => setZoom((z) => Math.min(3, z + 0.25));
	const zoomOut = () => setZoom((z) => Math.max(0.5, z - 0.25));

	const getTouchDistance = (touches: React.TouchList) => {
		if (touches.length < 2) return null;
		const touch1 = touches[0];
		const touch2 = touches[1];
		return Math.sqrt(
			Math.pow(touch2.clientX - touch1.clientX, 2) + Math.pow(touch2.clientY - touch1.clientY, 2)
		);
	};

	const handleTouchStart = (e: React.TouchEvent) => {
		if (e.touches.length === 2) {
			const distance = getTouchDistance(e.touches);
			lastTouchDistance.current = distance;
			initialZoom.current = zoom;
			e.preventDefault();
			e.stopPropagation();
		} else if (e.touches.length > 2) {
			e.preventDefault();
			e.stopPropagation();
		}
	};

	const handleTouchMove = (e: React.TouchEvent) => {
		if (e.touches.length === 2 && lastTouchDistance.current) {
			const distance = getTouchDistance(e.touches);
			if (distance) {
				const scale = distance / lastTouchDistance.current;
				const newZoom = Math.max(0.5, Math.min(3, initialZoom.current * scale));
				setZoom(newZoom);
			}
			e.preventDefault();
			e.stopPropagation();
		} else if (e.touches.length > 2) {
			e.preventDefault();
			e.stopPropagation();
		}
	};

	const handleTouchEnd = (e: React.TouchEvent) => {
		lastTouchDistance.current = null;
		if (e.touches.length === 0) {
			e.preventDefault();
		}
	};

	const handleWheel = (e: React.WheelEvent) => {
		if (e.ctrlKey || e.metaKey) {
			e.preventDefault();
			const delta = -e.deltaY * 0.01;
			setZoom((z) => Math.max(0.5, Math.min(3, z + delta)));
		}
	};

	return {
		zoom,
		setZoom,
		zoomIn,
		zoomOut,
		handleTouchStart,
		handleTouchMove,
		handleTouchEnd,
		handleWheel
	} as const;
};

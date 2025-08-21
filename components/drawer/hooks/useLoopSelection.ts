import { useEffect, useRef, useState } from 'react';
import type React from 'react';

export const useLoopSelection = () => {
	const [loopStart, setLoopStart] = useState<number | null>(null);
	const [loopEnd, setLoopEnd] = useState<number | null>(null);
	const [isDraggingLoop, setIsDraggingLoop] = useState(false);
	const [dragStartStep, setDragStartStep] = useState<number | null>(null);

	const handleStepMouseDown = (step: number, e: React.MouseEvent) => {
		if (e.shiftKey) {
			setIsDraggingLoop(true);
			setDragStartStep(step);
			setLoopStart(step);
			setLoopEnd(step);
			e.preventDefault();
		}
	};

	const handleStepMouseEnter = (step: number) => {
		if (isDraggingLoop && dragStartStep !== null) {
			const start = Math.min(dragStartStep, step);
			const end = Math.max(dragStartStep, step);
			setLoopStart(start);
			setLoopEnd(end);
		}
	};

	const handleStepMouseUp = () => {
		if (isDraggingLoop) {
			setIsDraggingLoop(false);
			setDragStartStep(null);
		}
	};

	const clearLoop = () => {
		setLoopStart(null);
		setLoopEnd(null);
	};

	const isStepInLoop = (step: number) => {
		if (loopStart === null || loopEnd === null) return false;
		return step >= loopStart && step <= loopEnd;
	};

	// Global mouseup
	useEffect(() => {
		const handleGlobalMouseUp = () => {
			if (isDraggingLoop) {
				setIsDraggingLoop(false);
				setDragStartStep(null);
			}
		};

		if (isDraggingLoop) {
			document.addEventListener('mouseup', handleGlobalMouseUp);
			return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
		}
	}, [isDraggingLoop]);

	return {
		loopStart,
		loopEnd,
		isDraggingLoop,
		handleStepMouseDown,
		handleStepMouseEnter,
		handleStepMouseUp,
		clearLoop,
		isStepInLoop
	} as const;
};

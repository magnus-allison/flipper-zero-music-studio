import { useEffect, useMemo, useRef, useState } from 'react';
import type { FMFData } from '@/utils/fmf';

export const useSequencerGrid = (data: FMFData | null) => {
	if (!data || !data.notes) {
		return {
			pitches: [],
			steps: 0,
			setSteps: () => {},
			grid: [],
			setGrid: () => {},
			gridRef: { current: [] },
			toggleCell: () => {}
		};
	}

	// Sequencer grid: pitches from C5 down to C3
	const pitches = useMemo(() => {
		const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
		const result: string[] = [];
		for (let oct = 5; oct >= 3; oct--) {
			for (const n of names) result.push(`${n}${oct}`);
		}
		return result;
	}, []);

	const [steps, setSteps] = useState<number>(16);

	const [grid, setGrid] = useState<boolean[][]>(() =>
		Array.from({ length: pitches.length }, () => Array.from({ length: 16 }, () => false))
	);

	// Keep a ref to the current grid for timer callbacks
	const gridRef = useRef(grid);
	useEffect(() => {
		gridRef.current = grid;
	}, [grid]);

	// Initialize steps when data first arrives
	const initializedRef = useRef(false);
	useEffect(() => {
		if (!initializedRef.current && data) {
			const suggested = Math.max(16, data.notes.length);
			setSteps(suggested);
			initializedRef.current = true;
		}
	}, [data]);

	// Populate grid from FMF notes when data changes
	useEffect(() => {
		const cols = steps;
		const newGrid = Array.from({ length: pitches.length }, () =>
			Array.from({ length: cols }, () => false)
		);
		if (data && data.notes && data.notes.length > 0) {
			let stepIndex = 0;
			for (const n of data.notes) {
				if (!n.isRest) {
					const name = `${n.note}${n.isSharp ? '#' : ''}${n.octave}`;
					const row = pitches.indexOf(name);
					if (row >= 0 && stepIndex < cols) {
						newGrid[row][stepIndex] = true;
					}
				}
				stepIndex = (stepIndex + 1) % cols;
			}
		}
		setGrid(newGrid);
		gridRef.current = newGrid;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data, steps, pitches]);

	// Adjust grid width when steps changes
	useEffect(() => {
		setGrid((g) =>
			g.map((row) => {
				const copy = row.slice(0, steps);
				while (copy.length < steps) copy.push(false);
				return copy;
			})
		);
	}, [steps]);

	const toggleCell = (row: number, col: number) => {
		setGrid((g) => {
			const copy = g.map((r) => r.slice());
			copy[row][col] = !copy[row][col];
			gridRef.current = copy;
			return copy;
		});
	};

	return { pitches, steps, setSteps, grid, setGrid, gridRef, toggleCell } as const;
};

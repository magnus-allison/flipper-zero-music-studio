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
			toggleCell: () => {},
			gridReady: false
		};
	}

	// Sequencer grid: dynamic pitch range derived from FMF notes (fallback to a sane default)
	const pitches = useMemo(() => {
		const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
		let minOct = Number.POSITIVE_INFINITY;
		let maxOct = Number.NEGATIVE_INFINITY;
		if (data && Array.isArray(data.notes) && data.notes.length > 0) {
			for (const n of data.notes) {
				if (!n.isRest && Number.isFinite(n.octave)) {
					if (n.octave < minOct) minOct = n.octave;
					if (n.octave > maxOct) maxOct = n.octave;
				}
			}
		}
		if (!Number.isFinite(minOct) || !Number.isFinite(maxOct)) {
			// Fallback window around project octave if no pitched notes present
			const base = data?.octave ?? 5;
			minOct = Math.max(1, base - 2);
			maxOct = Math.min(8, base + 1);
		}
		// Clamp and ensure order
		minOct = Math.max(1, Math.min(8, minOct));
		maxOct = Math.max(minOct, Math.min(8, maxOct));

		const result: string[] = [];
		for (let oct = maxOct; oct >= minOct; oct--) {
			for (const n of names) result.push(`${n}${oct}`);
		}
		return result;
	}, [data]);

	const [steps, setSteps] = useState<number>(() => {
		// Initialize to actual note count if data is available
		if (data && data.notes && data.notes.length > 0) {
			return Math.max(16, data.notes.length);
		}
		return 16;
	});

	const [grid, setGrid] = useState<boolean[][]>(() => {
		const cols = data && data.notes ? Math.max(16, data.notes.length) : 16;
		return Array.from({ length: pitches.length }, () => Array.from({ length: cols }, () => false));
	});

	const [gridReady, setGridReady] = useState<boolean>(false);

	// Keep a ref to the current grid for timer callbacks
	const gridRef = useRef(grid);
	useEffect(() => {
		gridRef.current = grid;
	}, [grid]);

	// Initialize steps when data first arrives
	const initializedRef = useRef<FMFData | null>(null);
	useEffect(() => {
		if (data && data !== initializedRef.current) {
			const suggested = Math.max(16, data.notes.length);
			setSteps(suggested);
			initializedRef.current = data;
		}
	}, [data]);

	// Populate grid from FMF notes when data changes
	useEffect(() => {
		setGridReady(false);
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
				stepIndex++;
				if (stepIndex >= cols) break; // Stop if we've filled the grid
			}
		}
		setGrid(newGrid);
		gridRef.current = newGrid;
		setGridReady(true);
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
			const willEnable = !copy[row][col];
			if (willEnable) {
				// Enforce one note per step: clear this column across all rows
				for (let r = 0; r < copy.length; r++) {
					copy[r][col] = false;
				}
			}
			copy[row][col] = willEnable;
			gridRef.current = copy;
			return copy;
		});
	};

	return { pitches, steps, setSteps, grid, setGrid, gridRef, toggleCell, gridReady } as const;
};

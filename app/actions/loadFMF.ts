'use server';

import fs from 'fs/promises';
import path from 'path';
import { parseFMF } from '@/utils/fmf';

// Load an FMF file from the /demo folder. If no fileName provided, use a sensible default.
export async function loadFMF(fileName?: string) {
	console.log('Loading FMF file:', fileName);
	const baseDir = path.join(process.cwd(), 'demo');
	const safeName = fileName ? path.basename(fileName) : 'Amazing_Grace.fmf';
	const filePath = path.join(baseDir, safeName);
	const file = await fs.readFile(filePath, 'utf8');
	const fmfData = parseFMF(file);
	return fmfData;
}

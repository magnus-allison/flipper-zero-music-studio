'use server';

import fs from 'fs/promises';
import { parseFMF } from '@/utils/fmf';

export async function loadFMF() {
	const filePath = process.cwd() + '/demo/Amazing_Grace.fmf';
	const file = await fs.readFile(filePath, 'utf8');
	const fmfData = parseFMF(file);
	return fmfData;
}

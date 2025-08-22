'use server';

import fs from 'fs/promises';
import path from 'path';

export async function listFiles(): Promise<string[]> {
	const demoDir = path.join(process.cwd(), 'songs');
	const entries = await fs.readdir(demoDir, { withFileTypes: true });
	return entries
		.filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.fmf'))
		.map((e) => e.name)
		.sort((a, b) => a.localeCompare(b));
}

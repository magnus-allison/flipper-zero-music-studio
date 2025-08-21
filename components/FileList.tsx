'use client';
import { Card } from '@/components/ui/Card';
import { FC } from 'react';
import { Button } from './ui/Button';

interface Props {
	files: string[];
}

export const FileList: FC<Props> = ({ files }) => {
	return (
		<Card>
			<ul className='flex flex-col gap-2'>
				{files.map((name) => (
					<li key={name}>
						<Button className='lowercase py-0'>{name}</Button>
					</li>
				))}
			</ul>
		</Card>
	);
};

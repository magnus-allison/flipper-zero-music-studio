'use client';
import { Card } from '@/components/ui/Card';
import { FC, use, useEffect } from 'react';
import { Button } from './ui/Button';
import Image from 'next/image';
import { useFMFState } from '@/state/fmf';
import { loadFMF } from '@/app/actions/loadFMF';

interface Props {
	files: string[];
}

export const FileList: FC<Props> = ({ files }) => {
	const { setFMFData } = useFMFState();

	useEffect(() => {
		loadFMF('Amazing_Grace.fmf').then((data) => {
			setFMFData(data);
		});
	}, [setFMFData]);

	return (
		<Card>
			<ul className='flex flex-col gap-2'>
				{files.map((name) => (
					<li key={name}>
						<Button
							className='lowercase py-0 text-2xl'
							onClick={() => {
								loadFMF(name).then((data) => {
									setFMFData(data);
								});
							}}
							icon={
								<Image
									src='/assets/icons/music.svg'
									alt='Music Icon'
									width={16}
									height={16}
									className='text-pink-950'
								/>
							}
						>
							{name}
						</Button>
					</li>
				))}
			</ul>
		</Card>
	);
};

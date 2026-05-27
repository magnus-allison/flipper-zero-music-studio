import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { type ReactNode } from 'react';
import { cn } from '@/utils/cn';
import './globals.css';

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export const metadata: Metadata = {
	title: 'Flipper Music Studio',
	description: 'Compose, edit, and export FMF tracks for Flipper.',
	viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
};

export default function RootLayout({
	children
}: Readonly<{
	children: ReactNode;
}>) {
	return (
		<html lang='en' className='bg-black'>
			<body
				className={cn(
					'antialiased min-h-screen bg-black text-slate-100',
					geistSans.variable,
					geistMono.variable
				)}
			>
				{children}
			</body>
		</html>
	);
}

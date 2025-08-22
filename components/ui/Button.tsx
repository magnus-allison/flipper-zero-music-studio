import { cn } from '@/utils/cn';
import { flipperFontClass } from '@/utils/font';
import type { ReactNode, ButtonHTMLAttributes, FC } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	children: ReactNode;
	icon?: ReactNode;
	selected?: boolean;
}

export const Button: FC<Props> = ({ children, icon, className, ...props }) => (
	<button
		{...props}
		className={cn(
			'border-2 text-flipper-orange text-3xl border-flipper-orange bg-[#4F1900] px-3 py-0.5 rounded-md cursor-pointer inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed uppercase',
			flipperFontClass,
			className
		)}
	>
		{icon && (
			<span
				className='inline-flex items-center filter brightness-0
			fill-amber-400
		'
			>
				{icon}
			</span>
		)}
		{children}
	</button>
);

export const MiniButton: FC<Props> = ({ className, selected, ...props }) => (
	<Button
		{...props}
		className={cn(
			'border-2 text-flipper-orange/80 text-xl border-flipper-dark-orange bg-[#4F1900] px-2 py-0.5 rounded-md cursor-pointer inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed uppercase',
			'py-0 text-xl bg-black',
			selected && 'border-flipper-orange text-flipper-orange',
			flipperFontClass,
			className
		)}
	></Button>
);

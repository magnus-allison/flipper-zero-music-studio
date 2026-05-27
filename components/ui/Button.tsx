import { cn } from '@/utils/cn';
import { flipperFontClass } from '@/utils/font';
import type { ReactNode, ButtonHTMLAttributes, FC } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	children: ReactNode;
	icon?: ReactNode | string;
	selected?: boolean;
}

const baseButtonStyles =
	'inline-flex items-center gap-2 rounded-md border-2 px-3 py-1 uppercase tracking-[0.06em] transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flipper-orange focus-visible:ring-offset-2 focus-visible:ring-offset-black active:translate-y-[1px] disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_4px_0_#2d0d00] hover:shadow-[0_6px_0_#2d0d00]';

const renderIcon = (icon?: ReactNode | string) => {
	if (!icon) return null;

	if (typeof icon === 'string') {
		return (
			<svg viewBox='0 0 24 24' className='w-5 h-5 shrink-0'>
				<use
					href={`/assets/flipper-connect.svg#${icon}`}
					className='fill-flipper-orange stroke-flipper-orange'
				/>
			</svg>
		);
	}

	return <span className='inline-flex items-center shrink-0'>{icon}</span>;
};

export const Button: FC<Props> = ({ children, icon, className, type = 'button', ...props }) => (
	<button
		{...props}
		type={type}
		className={cn(
			baseButtonStyles,
			'border-flipper-orange bg-[#3c1200] text-flipper-orange text-3xl',
			flipperFontClass,
			className
		)}
	>
		{renderIcon(icon)}
		{children}
	</button>
);

export const MiniButton: FC<Props> = ({ className, selected, type = 'button', ...props }) => (
	<Button
		{...props}
		type={type}
		aria-pressed={selected}
		className={cn(
			'border-flipper-dark-orange bg-[#1b0b04] text-flipper-orange/80 text-xl px-2 py-1 shadow-none hover:shadow-[0_3px_0_#2d0d00]',
			selected && 'border-flipper-orange text-flipper-orange shadow-[0_0_0_1px_rgba(255,130,0,0.4)]',
			className
		)}
	></Button>
);

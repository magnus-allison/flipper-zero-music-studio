import { cn } from '@/utils/cn';
import localFont from 'next/font/local';
import type { ReactNode, ButtonHTMLAttributes, FC } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	children: ReactNode;
	icon?: ReactNode;
}

const flipperFont = localFont({
	src: '../../public/fonts/haxrcorp-4089.otf',
	variable: '--font-flipper',
	display: 'swap'
});

export const Button: FC<Props> = ({ children, icon, className, ...props }) => (
	<button
		{...props}
		className={cn(
			'border-2 text-[#FF8200] text-3xl border-[#FF8200] bg-[#4F1900] px-3 py-0.5 rounded-md cursor-pointer inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed uppercase',
			flipperFont.className,
			className
		)}
	>
		{icon && (
			<span
				className='inline-flex items-center
  invert sepia saturate-[1000%] hue-rotate-[15deg] brightness-[95%] contrast-[90%]'
			>
				{icon}
			</span>
		)}
		{children}
	</button>
);

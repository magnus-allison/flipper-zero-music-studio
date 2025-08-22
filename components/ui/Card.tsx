import { cn } from '@/utils/cn';
import { type FC } from 'react';

interface Props {
	className?: string;
	children: React.ReactNode;
	style?: React.CSSProperties;
}

export const Card: FC<Props> = ({ className, children, style }) => {
	return (
		<div
			className={cn(
				'border-flipper-dark-orange border-4 p-4 rounded-xl shadow-lg flex flex-col bg-black',
				className
			)}
			style={style}
		>
			{children}
		</div>
	);
};

import { cn } from '@/utils/cn';
import { type FC } from 'react';

interface Props {
	className?: string;
	children: React.ReactNode;
}

export const Card: FC<Props> = ({ className, children }) => {
	return (
		<div
			className={cn(
				'border-[#6E2700] border-4 p-4 rounded-xl shadow-lg flex flex-col bg-black',
				className
			)}
		>
			{children}
		</div>
	);
};

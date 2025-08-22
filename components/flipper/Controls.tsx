import { type FC } from 'react';
import { type FlipperScreen } from './Flipper';
import { Button } from '../ui/Button';

interface Props {
	onChange: (mode: FlipperScreen) => void;
	mode: FlipperScreen;
}

export const Controls: FC<Props> = ({ mode, onChange }) => {
	return (
		<div className='flex gap-2 mb-4'>
			<Button onClick={() => onChange('Piano')}>Piano</Button>
			<Button onClick={() => onChange('Visualizer')}>Visualizer</Button>
			<Button onClick={() => onChange('Bubbles')}>Bubbles</Button>
		</div>
	);
};

import { type FC } from 'react';
import { type FlipperScreen } from './Flipper';
import { MiniButton } from '../ui/Button';

interface Props {
	onChange: (mode: FlipperScreen) => void;
	mode: FlipperScreen;
}

export const Controls: FC<Props> = ({ mode, onChange }) => {
	return (
		<div className='flex gap-2 mb-4'>
			<MiniButton onClick={() => onChange('Piano')} selected={mode === 'Piano'}>
				Piano
			</MiniButton>
			<MiniButton onClick={() => onChange('Visualizer')} selected={mode === 'Visualizer'}>
				Visualizer
			</MiniButton>
			<MiniButton selected={mode === 'Dolphin'} onClick={() => onChange('Dolphin')}>
				Dolphin
			</MiniButton>
			<MiniButton selected={mode === 'Settings'} onClick={() => onChange('Settings')}>
				Settings
			</MiniButton>
		</div>
	);
};

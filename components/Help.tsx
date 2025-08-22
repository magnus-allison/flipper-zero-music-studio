import { type FC } from 'react';

interface Props {}

export const Help: FC<Props> = () => {
	return (
		<div className='max-w-4xl mx-auto p-6 text-[#FF8200] space-y-8'>
			<h1 className='text-3xl font-bold mb-6 text-center'>🎵 Flipper Music Studio Help</h1>

			{/* FMF Files Section */}
			<div className='bg-[#0C0400] border border-[#FF8200] rounded-lg p-6'>
				<h2 className='text-2xl font-semibold mb-4 flex items-center'>
					📄 FMF Files (Flipper Music Format)
				</h2>
				<div className='space-y-4 text-sm'>
					<p>
						<strong>FMF</strong> is a simple text-based music format designed for the Flipper Zero
						device. These files contain musical sequences that can be played through the device's
						buzzer.
					</p>

					<div className='bg-black p-4 rounded border border-[#FF8200]/30'>
						<h3 className='font-semibold mb-2'>📝 FMF File Structure:</h3>
						<ul className='space-y-1 ml-4'>
							<li>
								• <strong>Filetype:</strong> Always starts with "Filetype: Flipper Music
								Format"
							</li>
							<li>
								• <strong>Version:</strong> Format version (usually 1)
							</li>
							<li>
								• <strong>BPM:</strong> Beats per minute (tempo)
							</li>
							<li>
								• <strong>Duration:</strong> Total song duration
							</li>
							<li>
								• <strong>Octave:</strong> Base octave for notes
							</li>
							<li>
								• <strong>Notes:</strong> The actual musical sequence
							</li>
						</ul>
					</div>

					<div className='bg-black p-4 rounded border border-[#FF8200]/30'>
						<h3 className='font-semibold mb-2'>🎵 Note Format:</h3>
						<p className='mb-2'>
							Notes are written as:{' '}
							<code className='bg-[#FF8200]/20 px-1 rounded'>duration+note+octave</code>
						</p>
						<ul className='space-y-1 ml-4'>
							<li>
								• <strong>Duration:</strong> 1, 2, 4, 8, 16, 32 (whole, half, quarter, eighth,
								etc.)
							</li>
							<li>
								• <strong>Note:</strong> C, C#, D, D#, E, F, F#, G, G#, A, A#, B, P (pause)
							</li>
							<li>
								• <strong>Octave:</strong> 1-8 (higher numbers = higher pitch)
							</li>
							<li>
								• <strong>Example:</strong>{' '}
								<code className='bg-[#FF8200]/20 px-1 rounded'>4C5</code> = Quarter note C in
								octave 5
							</li>
						</ul>
					</div>
				</div>
			</div>

			{/* Sequencer Section */}
			<div className='bg-[#0C0400] border border-[#FF8200] rounded-lg p-6'>
				<h2 className='text-2xl font-semibold mb-4 flex items-center'>🎹 The Sequencer</h2>
				<div className='space-y-4 text-sm'>
					<p>
						The sequencer is a powerful tool that lets you compose, edit, and visualize music in a
						grid-based interface. It's perfect for creating beats and melodies.
					</p>

					<div className='grid md:grid-cols-2 gap-4'>
						<div className='bg-black p-4 rounded border border-[#FF8200]/30'>
							<h3 className='font-semibold mb-2'>🎛️ How It Works:</h3>
							<ul className='space-y-1 ml-4'>
								<li>
									• <strong>Grid Interface:</strong> Each column is a time step
								</li>
								<li>
									• <strong>Rows:</strong> Different notes/pitches
								</li>
								<li>
									• <strong>Click Cells:</strong> Turn notes on/off
								</li>
								<li>
									• <strong>Playback:</strong> Listen to your creation
								</li>
								<li>
									• <strong>Loop:</strong> Repeat sections for composition
								</li>
							</ul>
						</div>

						<div className='bg-black p-4 rounded border border-[#FF8200]/30'>
							<h3 className='font-semibold mb-2'>⚡ Features:</h3>
							<ul className='space-y-1 ml-4'>
								<li>
									• <strong>Real-time playback</strong> with visual feedback
								</li>
								<li>
									• <strong>Tempo control</strong> to speed up/slow down
								</li>
								<li>
									• <strong>Note preview</strong> when clicking cells
								</li>
								<li>
									• <strong>Clear patterns</strong> to start fresh
								</li>
								<li>
									• <strong>Export to FMF</strong> for Flipper Zero
								</li>
							</ul>
						</div>
					</div>

					<div className='bg-black p-4 rounded border border-[#FF8200]/30'>
						<h3 className='font-semibold mb-2'>💡 Tips for Using the Sequencer:</h3>
						<ul className='space-y-1 ml-4'>
							<li>• Start with a simple beat pattern</li>
							<li>• Use the piano keys to test individual notes</li>
							<li>• Experiment with different tempos</li>
							<li>• Layer multiple notes for chords</li>
							<li>• Use the loop feature to perfect short sections</li>
						</ul>
					</div>
				</div>
			</div>

			{/* Quick Start Section */}
			<div className='bg-[#0C0400] border border-[#FF8200] rounded-lg p-6'>
				<h2 className='text-2xl font-semibold mb-4 flex items-center'>🚀 Quick Start Guide</h2>
				<div className='grid md:grid-cols-2 gap-6'>
					<div>
						<h3 className='font-semibold mb-2 text-[#FF8200]'>📁 Working with Files:</h3>
						<ol className='space-y-1 ml-4 text-sm list-decimal'>
							<li>Click the hamburger menu to browse FMF files</li>
							<li>Select a song to load it into the player</li>
							<li>Use the Library tab to manage your collection</li>
							<li>Import new FMF files or create your own</li>
						</ol>
					</div>

					<div>
						<h3 className='font-semibold mb-2 text-[#FF8200]'>🎵 Creating Music:</h3>
						<ol className='space-y-1 ml-4 text-sm list-decimal'>
							<li>Open the sequencer in the drawer below</li>
							<li>Click grid cells to place notes</li>
							<li>Hit play to hear your creation</li>
							<li>Adjust tempo and settings as needed</li>
							<li>Export to FMF when you're happy with it</li>
						</ol>
					</div>
				</div>
			</div>

			{/* Footer */}
			<div className='text-center text-xs opacity-75 pt-4 border-t border-[#FF8200]/30'>
				<p>🐬 Made for Flipper Zero enthusiasts • Compatible with official FMF format</p>
			</div>
		</div>
	);
};

'use client';
import { type FC, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { convertRTTLToFMF, convertNokiaComposerToFMF, convertRenoiseToFMF } from '@/utils/convert';

interface Props {}

export const Convert: FC<Props> = () => {
	const [activeTab, setActiveTab] = useState<'rttl' | 'nokia' | 'xrns'>('rttl');
	const [rttlInput, setRttlInput] = useState('');
	const [nokiaInput, setNokiaInput] = useState('');
	const [xrnsInput, setXrnsInput] = useState('');
	const [fmfOutput, setFmfOutput] = useState('');
	const [error, setError] = useState('');

	const convertToFMF = () => {
		setError('');

		let result;
		if (activeTab === 'rttl') {
			result = convertRTTLToFMF(rttlInput);
		} else if (activeTab === 'nokia') {
			result = convertNokiaComposerToFMF(nokiaInput);
		} else {
			result = convertRenoiseToFMF(xrnsInput);
		}

		if (result.error) {
			setError(result.error);
			setFmfOutput('');
		} else {
			setFmfOutput(result.fmfContent);
		}
	};

	const downloadFMF = () => {
		if (!fmfOutput) return;

		const blob = new Blob([fmfOutput], { type: 'text/plain' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'converted_song.fmf';
		link.click();
		URL.revokeObjectURL(url);
	};

	const copyToClipboard = () => {
		if (!fmfOutput) return;
		navigator.clipboard.writeText(fmfOutput);
	};

	return (
		<div className='max-w-4xl mx-auto p-6 text-[#FF8200] space-y-6'>
			<h1 className='text-3xl font-bold mb-6 text-center glow-text'>🎵 Music to FMF Converter</h1>

			{/* Tab Navigation */}
			<div className='flex justify-center mb-6'>
				<div className='bg-[#0C0400] border border-[#FF8200] rounded-lg p-1 flex'>
					<button
						onClick={() => setActiveTab('rttl')}
						className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
							activeTab === 'rttl'
								? 'bg-[#FF8200] text-black'
								: 'text-[#FF8200] hover:bg-[#FF8200]/20'
						}`}
					>
						📱 RTTL Format
					</button>
					<button
						onClick={() => setActiveTab('nokia')}
						className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
							activeTab === 'nokia'
								? 'bg-[#FF8200] text-black'
								: 'text-[#FF8200] hover:bg-[#FF8200]/20'
						}`}
					>
						🎹 Composer Keypresses
					</button>
					<button
						onClick={() => setActiveTab('xrns')}
						className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
							activeTab === 'xrns'
								? 'bg-[#FF8200] text-black'
								: 'text-[#FF8200] hover:bg-[#FF8200]/20'
						}`}
					>
						🎛️ Renoise XML
					</button>
				</div>
			</div>

			{/* Input Section */}
			<div
				className='bg-[#0C0400] border border-[#FF8200] rounded-lg p-6'
				style={{
					boxShadow: '0 0 20px rgba(255, 130, 0, 0.3), inset 0 0 20px rgba(255, 130, 0, 0.1)'
				}}
			>
				{activeTab === 'rttl' ? (
					<>
						<h2 className='text-xl font-semibold mb-4 glow-text'>📱 Nokia RTTL Input</h2>
						<div className='space-y-4'>
							<div>
								<label className='block text-sm font-medium mb-2'>RTTL Data:</label>
								<textarea
									value={rttlInput}
									onChange={(e) => setRttlInput(e.target.value)}
									placeholder='Introduction:d=4,o=5,b=180:8b7,8b,8b6,8b6,8b7,8b,8b6,8b6...'
									className='w-full h-32 p-3 bg-black border border-[#FF8200] rounded text-[#FF8200] placeholder-[#FF8200]/50 focus:outline-none focus:ring-2 focus:ring-[#FF8200]'
								/>
							</div>
						</div>
					</>
				) : activeTab === 'nokia' ? (
					<>
						<h2 className='text-xl font-semibold mb-4 glow-text'>🎹 Nokia Composer Keypresses</h2>
						<div className='space-y-4'>
							<div>
								<label className='block text-sm font-medium mb-2'>Nokia Composer Data:</label>
								<textarea
									value={nokiaInput}
									onChange={(e) => setNokiaInput(e.target.value)}
									placeholder={`Tere Naam - Tere Naam
Nokia Composer: Tempo: 112
8#a1, 8b1, 8#c2, 8#a1, 4.b1, 4-, 8b1, 8#g1, 16#f1, 8#g1, 2#g1...`}
									className='w-full h-32 p-3 bg-black border border-[#FF8200] rounded text-[#FF8200] placeholder-[#FF8200]/50 focus:outline-none focus:ring-2 focus:ring-[#FF8200]'
								/>
							</div>
						</div>
					</>
				) : (
					<>
						<h2 className='text-xl font-semibold mb-4 glow-text'>🎛️ Renoise Song.xml Input</h2>
						<div className='space-y-4'>
							<div>
								<label className='block text-sm font-medium mb-2'>
									Renoise Song.xml Content:
								</label>
								<textarea
									value={xrnsInput}
									onChange={(e) => setXrnsInput(e.target.value)}
									placeholder={`<?xml version="1.0" encoding="UTF-8"?>
<RenoiseSong doc_version="42">
  <GlobalSongData>
    <SongName>My Song</SongName>
    <Artist>Artist Name</Artist>
    <BeatsPerMin>120</BeatsPerMin>
    <Octave>5</Octave>
  </GlobalSongData>
  <PatternPool>
    <Patterns>
      <Pattern>
        <Tracks>
          <PatternTrack>
            <Lines>
              <Line index="0">
                <NoteColumns>
                  <NoteColumn>
                    <Note>C-4</Note>
                  </NoteColumn>
                </NoteColumns>
              </Line>
            </Lines>
          </PatternTrack>
        </Tracks>
      </Pattern>
    </Patterns>
  </PatternPool>
</RenoiseSong>`}
									className='w-full h-48 p-3 bg-black border border-[#FF8200] rounded text-[#FF8200] placeholder-[#FF8200]/50 focus:outline-none focus:ring-2 focus:ring-[#FF8200] text-xs font-mono'
								/>
							</div>
						</div>
					</>
				)}

				{error && (
					<div className='text-red-400 text-sm bg-red-900/20 border border-red-400 rounded p-3 mt-4'>
						{error}
					</div>
				)}

				<Button
					onClick={convertToFMF}
					className='w-full bg-[#FF8200] text-black hover:bg-[#6e2700] hover:text-[#FF8200] mt-4'
				>
					🔄 Convert to FMF
				</Button>
			</div>

			{/* Format Info */}
			<div
				className='bg-[#0C0400] border border-[#FF8200] rounded-lg p-6'
				style={{
					boxShadow: '0 0 20px rgba(255, 130, 0, 0.3), inset 0 0 20px rgba(255, 130, 0, 0.1)'
				}}
			>
				{activeTab === 'rttl' ? (
					<>
						<h3 className='text-lg font-semibold mb-3 glow-text'>📖 RTTL Format Guide</h3>
						<div className='text-sm space-y-2'>
							<p>
								<strong>Format:</strong>{' '}
								<code className='bg-[#FF8200]/20 px-1 rounded'>Name:defaults:notes</code>
							</p>
							<p>
								<strong>Defaults:</strong>
							</p>
							<ul className='ml-4 space-y-1'>
								<li>
									• <strong>d=</strong> Default duration (1,2,4,8,16,32)
								</li>
								<li>
									• <strong>o=</strong> Default octave (4,5,6,7,8)
								</li>
								<li>
									• <strong>b=</strong> BPM (beats per minute)
								</li>
							</ul>
							<p>
								<strong>Notes:</strong>{' '}
								<code className='bg-[#FF8200]/20 px-1 rounded'>
									[duration][note][#][octave][.]
								</code>
							</p>
							<ul className='ml-4 space-y-1'>
								<li>• Notes: a,b,c,d,e,f,g,p (p = pause)</li>
								<li>• Sharp: # (e.g., c#)</li>
								<li>• Dots: . (adds half duration)</li>
							</ul>
						</div>
					</>
				) : activeTab === 'nokia' ? (
					<>
						<h3 className='text-lg font-semibold mb-3 glow-text'>
							📖 Nokia Composer Format Guide
						</h3>
						<div className='text-sm space-y-2'>
							<p>
								<strong>Format:</strong>
							</p>
							<div className='bg-black p-3 rounded border border-[#FF8200]/30 font-mono text-xs'>
								Song Name - Artist Name
								<br />
								Nokia Composer: Tempo: 120
								<br />
								8#a1, 8b1, 8#c2, 4-, 2g1...
							</div>
							<p>
								<strong>Note Format:</strong>{' '}
								<code className='bg-[#FF8200]/20 px-1 rounded'>
									[duration][#][note][octave]
								</code>
							</p>
							<ul className='ml-4 space-y-1'>
								<li>
									• <strong>Duration:</strong> 1, 2, 4, 8, 16, 32 (whole, half, quarter,
									etc.)
								</li>
								<li>
									• <strong>Sharp:</strong> # (before note, e.g., #a1)
								</li>
								<li>
									• <strong>Notes:</strong> a, b, c, d, e, f, g
								</li>
								<li>
									• <strong>Octave:</strong> 1, 2, 3 (Nokia range, converted to FMF 4-6)
								</li>
								<li>
									• <strong>Pause:</strong> 4- (duration followed by dash)
								</li>
							</ul>
							<p>
								<strong>Example:</strong>
							</p>
							<ul className='ml-4 space-y-1'>
								<li>
									• <code className='bg-[#FF8200]/20 px-1 rounded'>8#a1</code> = Eighth note
									A# in octave 1
								</li>
								<li>
									• <code className='bg-[#FF8200]/20 px-1 rounded'>4b2</code> = Quarter note
									B in octave 2
								</li>
								<li>
									• <code className='bg-[#FF8200]/20 px-1 rounded'>2-</code> = Half note
									pause
								</li>
							</ul>
						</div>
					</>
				) : (
					<>
						<h3 className='text-lg font-semibold mb-3 glow-text'>📖 Renoise XML Format Guide</h3>
						<div className='text-sm space-y-2'>
							<p>
								<strong>About:</strong> Renoise is a digital audio workstation with a
								tracker-style sequencer. The Song.xml file contains the complete song
								structure including patterns, tracks, and notes.
							</p>
							<p>
								<strong>How to get Song.xml:</strong>
							</p>
							<ul className='ml-4 space-y-1'>
								<li>• Open your .xrns file with any ZIP extractor</li>
								<li>• Extract the Song.xml file from the archive</li>
								<li>• Copy and paste the XML content into the text area above</li>
							</ul>
							<p>
								<strong>XML Structure:</strong>
							</p>
							<div className='bg-black p-3 rounded border border-[#FF8200]/30 font-mono text-xs'>
								&lt;RenoiseSong&gt;
								<br />
								&nbsp;&nbsp;&lt;GlobalSongData&gt;
								<br />
								&nbsp;&nbsp;&nbsp;&nbsp;&lt;SongName&gt;Song Title&lt;/SongName&gt;
								<br />
								&nbsp;&nbsp;&nbsp;&nbsp;&lt;BeatsPerMin&gt;120&lt;/BeatsPerMin&gt;
								<br />
								&nbsp;&nbsp;&lt;/GlobalSongData&gt;
								<br />
								&nbsp;&nbsp;&lt;PatternPool&gt;...&lt;/PatternPool&gt;
								<br />
								&lt;/RenoiseSong&gt;
							</div>
							<p>
								<strong>Note Format:</strong> Notes in Renoise are typically in format like{' '}
								<code className='bg-[#FF8200]/20 px-1 rounded'>C-4</code>,{' '}
								<code className='bg-[#FF8200]/20 px-1 rounded'>D#5</code>, etc.
							</p>
							<ul className='ml-4 space-y-1'>
								<li>• Note names: C, D, E, F, G, A, B</li>
								<li>• Sharp notes: C#, D#, F#, G#, A#</li>
								<li>• Octave range: 0-9 (converted to FMF 4-8)</li>
								<li>• Empty/OFF notes become pauses in FMF</li>
							</ul>
						</div>
					</>
				)}
			</div>

			{/* FMF Output */}
			{fmfOutput && (
				<div
					className='bg-[#0C0400] border border-[#FF8200] rounded-lg p-6'
					style={{
						boxShadow: '0 0 20px rgba(255, 130, 0, 0.3), inset 0 0 20px rgba(255, 130, 0, 0.1)'
					}}
				>
					<h2 className='text-xl font-semibold mb-4 glow-text'>📄 Flipper Music Format Output</h2>

					<div className='space-y-4'>
						<textarea
							value={fmfOutput}
							readOnly
							className='w-full h-40 p-3 bg-black border border-[#FF8200] rounded text-[#FF8200] font-mono text-sm'
						/>

						<div className='flex gap-3'>
							<Button
								onClick={downloadFMF}
								className='flex-1 bg-[#FF8200] text-black hover:bg-[#6e2700] hover:text-[#FF8200]'
							>
								💾 Download .fmf File
							</Button>
							<Button
								onClick={copyToClipboard}
								className='flex-1 bg-transparent border border-[#FF8200] text-[#FF8200] hover:bg-[#FF8200] hover:text-black'
							>
								📋 Copy to Clipboard
							</Button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

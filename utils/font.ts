import localFont from 'next/font/local';

const flipperFont = localFont({
	src: '../public/fonts/haxrcorp-4089.otf',
	variable: '--font-flipper',
	display: 'swap'
});

export const flipperFontClass = flipperFont.className;

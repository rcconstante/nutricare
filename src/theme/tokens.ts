export const COLORS = {
  primary: '#174DA6',
  primaryVibrant: '#AFCAEB',
  lavenderBorder: '#A8D7FF',
  surfaceMuted: '#FBFCFE',
  ink: '#102444',
  inkMuted: '#516785',
  border: '#DCE6F3',
  textMuted: '#7084A0',
  danger: '#BD263B',
};
const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
};
export const font = (weight: keyof typeof fonts = 'regular') => ({
  fontFamily: fonts[weight],
});

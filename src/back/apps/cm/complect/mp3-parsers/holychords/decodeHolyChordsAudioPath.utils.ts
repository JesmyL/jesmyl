export const decodeHolyChordsAudioPath = (af: string, ak: string) => {
  if (!ak) return '';

  const bytes = Buffer.from(af, 'base64');
  for (let i = 0; i < bytes.length; i++) bytes[i] ^= ak.charCodeAt(i % ak.length);

  return bytes.toString('utf8');
};

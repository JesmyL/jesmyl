export const cleanText = (text: string | undefined): string => {
  if (!text) return '';
  return text.replace(/^([\w.-]+\.[a-z]{2,4}\s*[-–—:]*\s*)|(\s*[-–—:]*\s*[\w.-]+\.[a-z]{2,4})$/gi, '').trim();
};

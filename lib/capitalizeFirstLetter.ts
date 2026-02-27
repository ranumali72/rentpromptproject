export const capitalizeFirstLetter = (text: any): string => {
  if (!text) return "";
  
  if (Array.isArray(text)) {
    return text.map(t => capitalizeFirstLetter(t)).join(', ');
  }
  
  if (typeof text !== 'string') {
    text = String(text);
  }

  return text.charAt(0).toUpperCase() + text.slice(1);
};

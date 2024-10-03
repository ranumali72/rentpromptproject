export function getSelectedModel(): string {
    if (typeof window !== 'undefined') {
      const storedModel = localStorage.getItem('selectedModel');
      return storedModel || '66b3ca89c94560d255a7f14d';
    } else {
      // Default model
      return '66b3ca89c94560d255a7f14d';
    }
  }
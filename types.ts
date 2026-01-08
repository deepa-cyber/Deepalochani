
export interface Sticker {
  letter: string;
  word: string;
  imageUrl: string;
  id: string;
  style: string;
}

export interface LetterInfo {
  letter: string;
  suggestions: string[];
  color: string;
}

export type AppState = 'LEARN' | 'GALLERY' | 'LEVEL_UP';
export type ArtStyle = 'Realistic' | 'Fairy' | 'Vehicle' | 'Flower' | 'Space' | 'Ocean';

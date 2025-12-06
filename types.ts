export enum NoteColor {
  White = 'white',
  RetroOrange = 'retro-orange',
  RetroGreen = 'retro-green',
  RetroBronze = 'retro-bronze',
}

export interface Note {
  id: string;
  content: string;
  color: NoteColor;
  x: number;
  y: number;
  zIndex: number;
  rotation: number;
}
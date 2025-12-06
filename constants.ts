import { NoteColor } from './types';

// Tailwind classes for each color state with transparency but no blur
export const COLOR_STYLES: Record<NoteColor, string> = {
  // Transparent white
  [NoteColor.White]: 'bg-white/60 text-stone-800 border-white/30',
  // Retro Comfortable Orange (muted terracotta)
  [NoteColor.RetroOrange]: 'bg-[#E6A57E]/70 text-[#4A3B2A] border-[#E6A57E]/30',
  // Retro Comfortable Green (sage)
  [NoteColor.RetroGreen]: 'bg-[#A3B18A]/70 text-[#2C3A21] border-[#A3B18A]/30',
  // Retro Comfortable Bronze (muted brown/bronze)
  [NoteColor.RetroBronze]: 'bg-[#BFA588]/70 text-[#3E2F20] border-[#BFA588]/30',
};

// Cycle order: White -> RetroOrange -> RetroGreen -> RetroBronze -> White
export const COLOR_CYCLE: NoteColor[] = [
  NoteColor.White,
  NoteColor.RetroOrange,
  NoteColor.RetroGreen,
  NoteColor.RetroBronze,
];

// No longer using fixed size, but keeping a fallback just in case
export const DEFAULT_NOTE_WIDTH = 150;
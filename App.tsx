import React, { useState, useEffect, useRef } from 'react';
import StickyNote from './components/StickyNote';
import InputArea from './components/InputArea';
import { Note, NoteColor } from './types';

const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  // Update container size on resize to ensure boundaries are always correct
  useEffect(() => {
    const handleResize = () => {
      setContainerSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Load notes from localStorage with safe migration
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const saved = localStorage.getItem('sticky-notes-data');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migration logic: Ensure items have x, y, zIndex
        return parsed.map((n: any) => ({
          ...n,
          x: typeof n.x === 'number' ? n.x : Math.random() * (window.innerWidth - 200),
          y: typeof n.y === 'number' ? n.y : Math.random() * (window.innerHeight - 300) + 50,
          zIndex: typeof n.zIndex === 'number' ? n.zIndex : 1,
          rotation: 0, // Force rotation to 0 for existing notes
          // Remove old column property if exists
          column: undefined 
        }));
      }
    } catch (e) {
      console.error("Failed to load notes:", e);
    }
    return [];
  });

  const [inputValue, setInputValue] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Save to localStorage whenever notes change
  useEffect(() => {
    localStorage.setItem('sticky-notes-data', JSON.stringify(notes));
  }, [notes]);

  // SYNC ACROSS TABS
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'sticky-notes-data' && e.newValue) {
        try {
          const syncedNotes = JSON.parse(e.newValue);
          setNotes(syncedNotes);
        } catch (err) {
          console.error("Sync failed:", err);
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleInputChange = (val: string) => {
    setInputValue(val);
  };

  const getNextZIndex = () => {
    if (notes.length === 0) return 1;
    return Math.max(...notes.map(n => n.zIndex || 0)) + 1;
  };

  const handleEnterKey = () => {
    const cleanContent = inputValue.trim();
    if (!cleanContent) return;

    const segments = cleanContent.split(/\s+/).filter(s => s.length > 0);
    if (segments.length === 0) return;

    let currentZ = getNextZIndex();

    // Calculate center position
    const ESTIMATED_NOTE_SIZE = 180;
    const centerX = (containerSize.width - ESTIMATED_NOTE_SIZE) / 2;
    const centerY = (containerSize.height - ESTIMATED_NOTE_SIZE) / 2;

    const newNotes: Note[] = segments.map((segment) => {
      const jitterX = (Math.random() - 0.5) * 20; 
      const jitterY = (Math.random() - 0.5) * 20;

      return {
        id: generateId(),
        content: segment,
        color: NoteColor.White,
        x: Math.max(0, centerX + jitterX),
        y: Math.max(0, centerY + jitterY),
        zIndex: currentZ++,
        rotation: 0,
      };
    });

    setNotes((prev) => [...prev, ...newNotes]);
    setInputValue('');
  };

  const handleColorChange = (id: string, nextColor: NoteColor) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, color: nextColor } : n))
    );
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleUpdatePosition = (id: string, x: number, y: number) => {
    setNotes((prev) => 
      prev.map((n) => (n.id === id ? { ...n, x, y } : n))
    );
  };

  const handleBringToFront = (id: string) => {
    const maxZ = getNextZIndex();
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, zIndex: maxZ } : n))
    );
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[100dvh] bg-[#EFECE5] overflow-hidden"
    >
      {notes.map((note) => (
        <StickyNote
          key={note.id}
          note={note}
          onColorChange={handleColorChange}
          onDelete={handleDeleteNote}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={handleUpdatePosition}
          onInteractionEnd={() => setIsDragging(false)}
          bringToFront={handleBringToFront}
        />
      ))}

      <InputArea
        value={inputValue}
        onChange={handleInputChange}
        onEnter={handleEnterKey}
        isHidden={isDragging}
      />
    </div>
  );
};

export default App;
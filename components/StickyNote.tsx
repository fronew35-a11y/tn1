import React, { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Note, NoteColor } from '../types';
import { COLOR_STYLES, COLOR_CYCLE } from '../constants';

interface StickyNoteProps {
  note: Note;
  onColorChange: (id: string, nextColor: NoteColor) => void;
  onDelete: (id: string) => void;
  onDragStart: () => void;
  onDragEnd: (id: string, x: number, y: number) => void;
  onInteractionEnd?: () => void;
  bringToFront: (id: string) => void;
}

const StickyNote: React.FC<StickyNoteProps> = ({
  note,
  onColorChange,
  onDelete,
  onDragStart,
  onDragEnd,
  onInteractionEnd,
  bringToFront,
}) => {
  const noteRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Ref to store the offset between the cursor and the top-left corner of the note
  const dragOffset = useRef({ x: 0, y: 0 });
  
  // Store boundaries calculated at the moment drag starts
  const dragBounds = useRef({ maxX: 0, maxY: 0 });
  
  // Track total movement distance to distinguish between a Tap (Color Change) and a Drag
  const totalMoveDistance = useRef(0);

  const handlePointerDown = (e: React.PointerEvent) => {
    // Only allow main button (left click or touch)
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();
    e.preventDefault(); 

    const target = e.currentTarget as HTMLDivElement;
    
    // CAPTURE POINTER: Locks drag to this element
    try {
      target.setPointerCapture(e.pointerId);
    } catch (err) {
      // Fallback
    }

    bringToFront(note.id);
    onDragStart();
    setIsDragging(true);
    
    totalMoveDistance.current = 0;
    
    // CALCULATE BOUNDARIES ON DRAG START
    if (noteRef.current && noteRef.current.offsetParent) {
      const parent = noteRef.current.offsetParent as HTMLElement;
      const parentWidth = parent.clientWidth;
      const parentHeight = parent.clientHeight;
      const noteWidth = noteRef.current.offsetWidth;
      const noteHeight = noteRef.current.offsetHeight;

      dragBounds.current = {
        maxX: Math.max(0, parentWidth - noteWidth),
        maxY: Math.max(0, parentHeight - noteHeight)
      };
    } else {
      dragBounds.current = { maxX: window.innerWidth - 150, maxY: window.innerHeight - 150 };
    }
    
    dragOffset.current = {
      x: e.clientX - note.x,
      y: e.clientY - note.y
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !noteRef.current) return;

    e.stopPropagation();
    e.preventDefault();

    // 1. Calculate raw position
    const rawX = e.clientX - dragOffset.current.x;
    const rawY = e.clientY - dragOffset.current.y;

    // 2. Track movement
    totalMoveDistance.current += Math.abs(e.movementX) + Math.abs(e.movementY);

    // 3. HARD CLAMP using pre-calculated bounds
    const clampedX = Math.max(0, Math.min(rawX, dragBounds.current.maxX));
    const clampedY = Math.max(0, Math.min(rawY, dragBounds.current.maxY));

    // 4. Update DOM
    noteRef.current.style.left = `${clampedX}px`;
    noteRef.current.style.top = `${clampedY}px`;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const target = e.currentTarget as HTMLDivElement;
    try {
      target.releasePointerCapture(e.pointerId);
    } catch (err) { }

    setIsDragging(false);

    // Click vs Drag logic
    if (totalMoveDistance.current < 5) {
      const currentIndex = COLOR_CYCLE.indexOf(note.color);
      const nextIndex = (currentIndex + 1) % COLOR_CYCLE.length;
      onColorChange(note.id, COLOR_CYCLE[nextIndex]);
    } else {
      if (noteRef.current) {
        const currentLeft = parseFloat(noteRef.current.style.left || String(note.x));
        const currentTop = parseFloat(noteRef.current.style.top || String(note.y));
        onDragEnd(note.id, Math.round(currentLeft), Math.round(currentTop));
      }
    }

    // Always signal that interaction has ended so parent can reset global states (like InputArea visibility)
    if (onInteractionEnd) {
      onInteractionEnd();
    }
  };

  const handleDelete = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
    onDelete(note.id);
  };

  return (
    <div
      ref={noteRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      
      style={{
        position: 'absolute',
        left: note.x,
        top: note.y,
        zIndex: note.zIndex,
        touchAction: 'none',
        userSelect: 'none',
        cursor: isDragging ? 'grabbing' : 'grab',
        willChange: isDragging ? 'left, top' : 'auto',
      }}
      className={`
        flex items-center justify-center p-4 shadow-sm rounded-md border
        w-auto h-auto min-w-[140px] max-w-[220px]
        ${COLOR_STYLES[note.color]}
      `}
    >
      <button
        onClick={handleDelete}
        onPointerDown={(e) => e.stopPropagation()} 
        className="absolute top-1 right-1 p-1 opacity-40 hover:opacity-100"
        aria-label="Delete note"
      >
        <X size={14} strokeWidth={2.5} />
      </button>
      
      <span className="text-lg font-medium text-center break-words leading-snug pointer-events-none whitespace-pre-wrap select-none">
        {note.content}
      </span>
    </div>
  );
};

export default StickyNote;
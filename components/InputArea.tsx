import React, { useRef, useEffect } from 'react';

interface InputAreaProps {
  value: string;
  onChange: (value: string) => void;
  onEnter: () => void;
  isHidden?: boolean;
}

const InputArea: React.FC<InputAreaProps> = ({ value, onChange, onEnter, isHidden = false }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // REMOVED: The useEffect that auto-focused on mount.
  // This prevents the keyboard from popping up when the app loads or re-renders.

  // ADDED: Watch isHidden state.
  // When dragging starts (isHidden becomes true), we force the input to lose focus (blur).
  // This ensures the keyboard closes if the user touches a note while typing.
  useEffect(() => {
    if (isHidden && inputRef.current) {
      inputRef.current.blur();
    }
  }, [isHidden]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onEnter();
    }
  };

  return (
    <div 
      className={`fixed bottom-0 left-0 w-full p-6 pb-10 bg-gradient-to-t from-[#EFECE5] via-[#EFECE5] to-transparent z-50 transition-all duration-300 ease-in-out ${
        isHidden ? 'opacity-0 translate-y-10 pointer-events-none' : 'opacity-100 translate-y-0 pointer-events-auto'
      }`}
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className="w-full bg-transparent border-b border-stone-400 text-stone-800 text-xl py-2 px-1 focus:outline-none focus:border-stone-600 text-center"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="sentences"
        spellCheck="false"
      />
    </div>
  );
};

export default InputArea;
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';

interface TrashZoneProps {
  isVisible: boolean;
  isActive: boolean; // True if a note is hovering over the delete zone
}

const TrashZone: React.FC<TrashZoneProps> = ({ isVisible, isActive }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`fixed bottom-0 left-0 w-full h-32 z-40 flex items-center justify-center pointer-events-none bg-gradient-to-t ${
            isActive ? 'from-red-100/80' : 'from-gray-200/50'
          } to-transparent`}
        >
          <motion.div
            animate={{ scale: isActive ? 1.2 : 1, color: isActive ? '#ef4444' : '#9ca3af' }}
            className="mb-8"
          >
            <Trash2 size={40} strokeWidth={1.5} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TrashZone;

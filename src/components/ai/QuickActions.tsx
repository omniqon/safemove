'use client';

import { motion } from 'framer-motion';
import { MapPin, Navigation, ArrowUpDown, Bath } from 'lucide-react';

interface QuickActionsProps {
  onAction: (action: string) => void;
}

export function QuickActions({ onAction }: QuickActionsProps) {
  const actions = [
    { 
      id: 'nearby', 
      label: '주변 시설', 
      icon: MapPin, 
      gradient: 'from-blue-500 to-cyan-400',
      bg: 'bg-blue-50 hover:bg-blue-100',
    },
    { 
      id: 'route', 
      label: '길 찾기', 
      icon: Navigation, 
      gradient: 'from-emerald-500 to-teal-400',
      bg: 'bg-emerald-50 hover:bg-emerald-100',
    },
    { 
      id: 'elevator', 
      label: '엘리베이터', 
      icon: ArrowUpDown, 
      gradient: 'from-purple-500 to-violet-400',
      bg: 'bg-purple-50 hover:bg-purple-100',
    },
    { 
      id: 'toilet', 
      label: '화장실', 
      icon: Bath, 
      gradient: 'from-orange-500 to-amber-400',
      bg: 'bg-orange-50 hover:bg-orange-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
      {actions.map((action, index) => (
        <motion.button
          key={action.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, type: 'spring', stiffness: 300 }}
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onAction(action.id)}
          className={`flex items-center gap-3 p-4 rounded-2xl ${action.bg} transition-all duration-200 shadow-sm hover:shadow-md`}
        >
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-sm`}>
            <action.icon className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-sm text-foreground">{action.label}</span>
        </motion.button>
      ))}
    </div>
  );
}

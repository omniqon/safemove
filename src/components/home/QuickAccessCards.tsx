'use client';

import { motion } from 'framer-motion';
import { 
  Accessibility, 
  ParkingSquare, 
  Toilet, 
  ArrowUpDown, 
  Coffee,
  Hospital,
  Train,
  Building
} from 'lucide-react';

interface QuickAccessCardsProps {
  onCategorySelect: (category: string) => void;
}

const categories = [
  { 
    id: 'hospital', 
    label: '병원/의원', 
    icon: Hospital, 
    color: 'bg-rose-50 text-rose-600 border-rose-100',
    hoverColor: 'hover:bg-rose-100',
  },
  { 
    id: 'toilet', 
    label: '공중화장실', 
    icon: Toilet, 
    color: 'bg-purple-50 text-purple-600 border-purple-100',
    hoverColor: 'hover:bg-purple-100',
  },
  { 
    id: 'parking', 
    label: '주차장', 
    icon: ParkingSquare, 
    color: 'bg-blue-50 text-blue-600 border-blue-100',
    hoverColor: 'hover:bg-blue-100',
  },
  { 
    id: 'public', 
    label: '공공시설', 
    icon: Building, 
    color: 'bg-slate-50 text-slate-600 border-slate-100',
    hoverColor: 'hover:bg-slate-100',
  },
  { 
    id: 'welfare', 
    label: '복지시설', 
    icon: Accessibility, 
    color: 'bg-pink-50 text-pink-600 border-pink-100',
    hoverColor: 'hover:bg-pink-100',
  },
  { 
    id: 'cafe', 
    label: '휴게/편의', 
    icon: Coffee, 
    color: 'bg-orange-50 text-orange-600 border-orange-100',
    hoverColor: 'hover:bg-orange-100',
  },
  { 
    id: 'education', 
    label: '교육시설', 
    icon: Building, 
    color: 'bg-sky-50 text-sky-600 border-sky-100',
    hoverColor: 'hover:bg-sky-100',
  },
  { 
    id: 'park', 
    label: '공원', 
    icon: Train, 
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    hoverColor: 'hover:bg-emerald-100',
  },
];

export function QuickAccessCards({ onCategorySelect }: QuickAccessCardsProps) {
  return (
    <div className="w-full overflow-x-auto scrollbar-hide">
      <div className="flex gap-2 px-4 py-2 min-w-max">
        {categories.map((category, idx) => (
          <motion.button
            key={category.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05, type: 'spring', stiffness: 300 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onCategorySelect(category.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full border ${category.color} ${category.hoverColor} transition-all duration-200 shadow-sm`}
          >
            <category.icon className="w-4 h-4" />
            <span className="text-sm font-medium whitespace-nowrap">{category.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}


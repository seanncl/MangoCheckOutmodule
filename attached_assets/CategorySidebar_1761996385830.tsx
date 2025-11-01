import React from 'react';
import { ScissorsIcon, StarIcon, SparklesIcon, SmileIcon, WavesIcon } from 'lucide-react';
interface CategorySidebarProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  serviceCounts: Record<string, number>;
}
export function CategorySidebar({
  selectedCategory,
  onSelectCategory,
  serviceCounts
}: CategorySidebarProps) {
  const categories = [{
    id: 'ALL',
    label: 'All Services',
    icon: SparklesIcon,
    color: 'blue'
  }, {
    id: 'POPULAR',
    label: 'Popular',
    icon: StarIcon,
    color: 'amber'
  }, {
    id: 'HAIR',
    label: 'Hair',
    icon: ScissorsIcon,
    color: 'purple'
  }, {
    id: 'NAILS',
    label: 'Nails',
    icon: SmileIcon,
    color: 'pink'
  }, {
    id: 'SPA',
    label: 'Spa',
    icon: WavesIcon,
    color: 'teal'
  }];
  const getColorClasses = (color: string, isSelected: boolean) => {
    const colors = {
      blue: {
        bg: isSelected ? 'bg-blue-50' : 'bg-white',
        border: isSelected ? 'border-blue-500' : 'border-gray-200',
        text: isSelected ? 'text-blue-700' : 'text-gray-700',
        icon: isSelected ? 'text-blue-600' : 'text-gray-400',
        iconBg: isSelected ? 'bg-blue-100' : 'bg-gray-100',
        count: isSelected ? 'text-blue-600 bg-blue-100' : 'text-gray-500 bg-gray-100',
        shadow: isSelected ? 'shadow-lg shadow-blue-100' : 'shadow-sm'
      },
      amber: {
        bg: isSelected ? 'bg-amber-50' : 'bg-white',
        border: isSelected ? 'border-amber-500' : 'border-gray-200',
        text: isSelected ? 'text-amber-700' : 'text-gray-700',
        icon: isSelected ? 'text-amber-600' : 'text-gray-400',
        iconBg: isSelected ? 'bg-amber-100' : 'bg-gray-100',
        count: isSelected ? 'text-amber-600 bg-amber-100' : 'text-gray-500 bg-gray-100',
        shadow: isSelected ? 'shadow-lg shadow-amber-100' : 'shadow-sm'
      },
      purple: {
        bg: isSelected ? 'bg-purple-50' : 'bg-white',
        border: isSelected ? 'border-purple-500' : 'border-gray-200',
        text: isSelected ? 'text-purple-700' : 'text-gray-700',
        icon: isSelected ? 'text-purple-600' : 'text-gray-400',
        iconBg: isSelected ? 'bg-purple-100' : 'bg-gray-100',
        count: isSelected ? 'text-purple-600 bg-purple-100' : 'text-gray-500 bg-gray-100',
        shadow: isSelected ? 'shadow-lg shadow-purple-100' : 'shadow-sm'
      },
      pink: {
        bg: isSelected ? 'bg-pink-50' : 'bg-white',
        border: isSelected ? 'border-pink-500' : 'border-gray-200',
        text: isSelected ? 'text-pink-700' : 'text-gray-700',
        icon: isSelected ? 'text-pink-600' : 'text-gray-400',
        iconBg: isSelected ? 'bg-pink-100' : 'bg-gray-100',
        count: isSelected ? 'text-pink-600 bg-pink-100' : 'text-gray-500 bg-gray-100',
        shadow: isSelected ? 'shadow-lg shadow-pink-100' : 'shadow-sm'
      },
      teal: {
        bg: isSelected ? 'bg-teal-50' : 'bg-white',
        border: isSelected ? 'border-teal-500' : 'border-gray-200',
        text: isSelected ? 'text-teal-700' : 'text-gray-700',
        icon: isSelected ? 'text-teal-600' : 'text-gray-400',
        iconBg: isSelected ? 'bg-teal-100' : 'bg-gray-100',
        count: isSelected ? 'text-teal-600 bg-teal-100' : 'text-gray-500 bg-gray-100',
        shadow: isSelected ? 'shadow-lg shadow-teal-100' : 'shadow-sm'
      }
    };
    return colors[color as keyof typeof colors];
  };
  return <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="px-8 py-8 border-b border-gray-200 bg-white">
        <h2 className="text-2xl font-bold text-gray-900">Services</h2>
        <p className="text-base text-gray-500 mt-2">Select a category</p>
      </div>
      {/* Category List */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <nav className="space-y-3">
          {categories.map(cat => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          const count = serviceCounts[cat.id] || 0;
          const colorClasses = getColorClasses(cat.color, isSelected);
          return <button key={cat.id} onClick={() => onSelectCategory(cat.id)} className={`
                  w-full flex items-center gap-4
                  px-5 py-5 rounded-2xl
                  border-2 ${colorClasses.border}
                  ${colorClasses.bg}
                  ${colorClasses.shadow}
                  hover:scale-105 hover:shadow-xl
                  transition-all duration-300
                  group
                `}>
                {/* Icon Container */}
                <div className={`
                  w-14 h-14 rounded-xl ${colorClasses.iconBg}
                  flex items-center justify-center
                  flex-shrink-0
                  transition-transform duration-300
                  group-hover:scale-110
                `}>
                  <Icon className={`w-7 h-7 ${colorClasses.icon}`} />
                </div>
                {/* Text Content */}
                <div className="flex-1 min-w-0 text-left">
                  <span className={`
                    text-lg font-bold ${colorClasses.text}
                    block truncate
                  `}>
                    {cat.label}
                  </span>
                  <span className="text-sm text-gray-500 block mt-0.5">
                    {count} {count === 1 ? 'service' : 'services'}
                  </span>
                </div>
                {/* Count Badge */}
                <span className={`
                  text-base font-bold ${colorClasses.count}
                  px-4 py-2 rounded-xl
                  flex-shrink-0
                `}>
                  {count}
                </span>
              </button>;
        })}
        </nav>
      </div>
      {/* Footer Info */}
      <div className="px-8 py-6 border-t border-gray-200 bg-white">
        <p className="text-sm text-gray-500 leading-relaxed">
          Browse through our services or use search to find exactly what you
          need.
        </p>
      </div>
    </div>;
}
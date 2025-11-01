import React from 'react';
import { ClockIcon, PlusIcon } from 'lucide-react';
interface ServiceCardProps {
  service: {
    id: number;
    name: string;
    price: number;
    duration: string;
  };
  onAdd: (service: any) => void;
  isCompact?: boolean;
  categoryColor?: string;
}
export function ServiceCard({
  service,
  onAdd,
  isCompact = false,
  categoryColor
}: ServiceCardProps) {
  const getColorClasses = (color?: string) => {
    if (!color) {
      return {
        bgGradient: 'from-white to-gray-50',
        border: 'border-gray-200',
        hoverBorder: 'hover:border-gray-300',
        iconBg: 'bg-gray-100',
        icon: 'text-gray-600',
        hoverIconBg: 'group-hover:bg-gray-200',
        durationBg: 'bg-gray-100'
      };
    }
    const colors = {
      purple: {
        bgGradient: 'from-purple-50/50 to-white',
        border: 'border-purple-200',
        hoverBorder: 'hover:border-purple-300',
        iconBg: 'bg-purple-100',
        icon: 'text-purple-600',
        hoverIconBg: 'group-hover:bg-purple-200',
        durationBg: 'bg-purple-50'
      },
      pink: {
        bgGradient: 'from-pink-50/50 to-white',
        border: 'border-pink-200',
        hoverBorder: 'hover:border-pink-300',
        iconBg: 'bg-pink-100',
        icon: 'text-pink-600',
        hoverIconBg: 'group-hover:bg-pink-200',
        durationBg: 'bg-pink-50'
      },
      blue: {
        bgGradient: 'from-blue-50/50 to-white',
        border: 'border-blue-200',
        hoverBorder: 'hover:border-blue-300',
        iconBg: 'bg-blue-100',
        icon: 'text-blue-600',
        hoverIconBg: 'group-hover:bg-blue-200',
        durationBg: 'bg-blue-50'
      },
      emerald: {
        bgGradient: 'from-emerald-50/50 to-white',
        border: 'border-emerald-200',
        hoverBorder: 'hover:border-emerald-300',
        iconBg: 'bg-emerald-100',
        icon: 'text-emerald-600',
        hoverIconBg: 'group-hover:bg-emerald-200',
        durationBg: 'bg-emerald-50'
      },
      rose: {
        bgGradient: 'from-rose-50/50 to-white',
        border: 'border-rose-200',
        hoverBorder: 'hover:border-rose-300',
        iconBg: 'bg-rose-100',
        icon: 'text-rose-600',
        hoverIconBg: 'group-hover:bg-rose-200',
        durationBg: 'bg-rose-50'
      },
      teal: {
        bgGradient: 'from-teal-50/50 to-white',
        border: 'border-teal-200',
        hoverBorder: 'hover:border-teal-300',
        iconBg: 'bg-teal-100',
        icon: 'text-teal-600',
        hoverIconBg: 'group-hover:bg-teal-200',
        durationBg: 'bg-teal-50'
      },
      violet: {
        bgGradient: 'from-violet-50/50 to-white',
        border: 'border-violet-200',
        hoverBorder: 'hover:border-violet-300',
        iconBg: 'bg-violet-100',
        icon: 'text-violet-600',
        hoverIconBg: 'group-hover:bg-violet-200',
        durationBg: 'bg-violet-50'
      },
      amber: {
        bgGradient: 'from-amber-50/50 to-white',
        border: 'border-amber-200',
        hoverBorder: 'hover:border-amber-300',
        iconBg: 'bg-amber-100',
        icon: 'text-amber-600',
        hoverIconBg: 'group-hover:bg-amber-200',
        durationBg: 'bg-amber-50'
      },
      green: {
        bgGradient: 'from-green-50/50 to-white',
        border: 'border-green-200',
        hoverBorder: 'hover:border-green-300',
        iconBg: 'bg-green-100',
        icon: 'text-green-600',
        hoverIconBg: 'group-hover:bg-green-200',
        durationBg: 'bg-green-50'
      },
      sky: {
        bgGradient: 'from-sky-50/50 to-white',
        border: 'border-sky-200',
        hoverBorder: 'hover:border-sky-300',
        iconBg: 'bg-sky-100',
        icon: 'text-sky-600',
        hoverIconBg: 'group-hover:bg-sky-200',
        durationBg: 'bg-sky-50'
      },
      cyan: {
        bgGradient: 'from-cyan-50/50 to-white',
        border: 'border-cyan-200',
        hoverBorder: 'hover:border-cyan-300',
        iconBg: 'bg-cyan-100',
        icon: 'text-cyan-600',
        hoverIconBg: 'group-hover:bg-cyan-200',
        durationBg: 'bg-cyan-50'
      }
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };
  const colorClasses = getColorClasses(categoryColor);
  if (isCompact) {
    return <button onClick={() => onAdd(service)} className={`
          group flex items-center gap-3 p-3 rounded-xl
          bg-gradient-to-br ${colorClasses.bgGradient}
          border-2 ${colorClasses.border}
          transition-all duration-200
          ${colorClasses.hoverBorder} hover:shadow-md hover:scale-[1.02]
          active:scale-100
          text-left
        `}>
        {/* Add Icon */}
        <div className={`w-8 h-8 rounded-lg ${colorClasses.iconBg} flex items-center justify-center flex-shrink-0 ${colorClasses.hoverIconBg} transition-colors`}>
          <PlusIcon className={`w-4 h-4 ${colorClasses.icon}`} />
        </div>
        {/* Service Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-gray-900 truncate group-hover:text-gray-800">
            {service.name}
          </h3>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <ClockIcon className="w-3 h-3" />
              {service.duration}
            </span>
          </div>
        </div>
        {/* Price */}
        <div className="text-base font-bold text-gray-900 flex-shrink-0">
          ${service.price.toFixed(2)}
        </div>
      </button>;
  }
  return <button onClick={() => onAdd(service)} className={`
        group relative p-3.5 rounded-2xl
        bg-gradient-to-br ${colorClasses.bgGradient}
        border-2 ${colorClasses.border}
        transition-all duration-300 ease-out
        hover:scale-105 hover:shadow-2xl ${colorClasses.hoverBorder}
        active:scale-100
        text-left overflow-hidden
        min-h-[125px]
      `} style={{
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8), inset 0 -1px 0 rgba(0, 0, 0, 0.05)'
  }}>
      {/* Inner Bevel */}
      <div className="absolute inset-0 rounded-2xl pointer-events-none" style={{
      boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)'
    }} />
      {/* Content */}
      <div className="relative z-10 flex flex-col h-full justify-between gap-2.5">
        {/* Service Name */}
        <h3 className="text-sm font-bold text-gray-900 leading-tight group-hover:text-gray-800 transition-colors line-clamp-3">
          {service.name}
        </h3>
        {/* Duration Badge */}
        <div className={`flex items-center gap-1.5 text-xs text-gray-600 ${colorClasses.durationBg} px-2.5 py-1 rounded-lg w-fit`}>
          <ClockIcon className="w-3.5 h-3.5" />
          <span className="font-semibold">{service.duration}</span>
        </div>
        {/* Price Badge */}
        <div className="inline-flex items-center self-start">
          <div className="
              px-3.5 py-1.5 rounded-xl
              bg-gradient-to-br from-blue-500 to-blue-600
              text-white font-bold text-base
              transition-all duration-300
              group-hover:scale-110 group-hover:shadow-lg
            " style={{
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
        }}>
            ${service.price.toFixed(2)}
          </div>
        </div>
      </div>
      {/* Premium Corner Notch */}
      <div className="absolute top-0 right-0 w-8 h-8 overflow-hidden">
        <div className="absolute top-0 right-0 w-10 h-10 bg-gradient-to-br from-white/60 to-white/20 transform rotate-45 translate-x-3 -translate-y-3" style={{
        boxShadow: '-2px 2px 4px rgba(0, 0, 0, 0.1)'
      }} />
      </div>
      {/* Bottom Edge Highlight */}
      <div className="absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-50" />
    </button>;
}
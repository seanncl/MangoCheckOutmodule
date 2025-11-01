import React from 'react';
import { MoreVerticalIcon, XIcon } from 'lucide-react';
interface ServiceItemProps {
  service: {
    id: number;
    name: string;
    duration: string;
    price: number;
    staff: string | null;
  };
  onRemove: () => void;
}
export function ServiceItem({
  service,
  onRemove
}: ServiceItemProps) {
  return <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 mb-1">
            {service.name}
          </h4>
          <p className="text-xs text-gray-500">{service.duration}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-gray-900">
            ${service.price.toFixed(2)}
          </span>
          <button onClick={onRemove} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
            <XIcon className="w-4 h-4 text-gray-400 hover:text-gray-600" />
          </button>
        </div>
      </div>
    </div>;
}
import React from 'react';
import { ServiceItem } from './ServiceItem';
import { UserPlusIcon, PlusIcon } from 'lucide-react';
interface TicketSummaryProps {
  services: any[];
  onUpdateServices: (services: any[]) => void;
}
export function TicketSummary({
  services,
  onUpdateServices
}: TicketSummaryProps) {
  const subtotal = services.reduce((sum, service) => sum + service.price, 0);
  const serviceCharge = 10.65;
  const tax = 30.18;
  const total = subtotal + serviceCharge + tax;
  const removeService = (id: number) => {
    onUpdateServices(services.filter(s => s.id !== id));
  };
  return <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
      {/* Client Section */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
            Client
          </h3>
          <button className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <UserPlusIcon className="w-4 h-4 text-gray-400" />
          </button>
        </div>
        <p className="text-sm text-gray-500">Leave empty for walk-ins</p>
      </div>
      {/* Staff Assignment */}
      <div className="p-6 border-b border-gray-200">
        <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-b from-red-500 to-red-600 text-white shadow-lg shadow-red-200 hover:shadow-xl transition-all duration-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <UserPlusIcon className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="text-sm font-semibold">Assign Staff</div>
              <div className="text-xs opacity-90">
                {services.length} services • ${subtotal.toFixed(2)}
              </div>
            </div>
          </div>
        </button>
      </div>
      {/* Services List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {services.map(service => <ServiceItem key={service.id} service={service} onRemove={() => removeService(service.id)} />)}
        {/* Add Service Button */}
        <button className="w-full py-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-colors flex items-center justify-center gap-2 font-medium">
          <PlusIcon className="w-5 h-5" />
          Add Service
        </button>
      </div>
      {/* Summary Section */}
      <div className="border-t border-gray-200 p-6 space-y-4 bg-gray-50">
        {/* Breakdown */}
        <div className="space-y-2.5">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium text-gray-900">
              ${subtotal.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Service Charge</span>
            <span className="font-medium text-gray-900">
              ${serviceCharge.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Tax</span>
            <span className="font-medium text-gray-900">${tax.toFixed(2)}</span>
          </div>
        </div>
        <div className="h-px bg-gray-300" />
        {/* Total */}
        <div className="flex justify-between items-baseline">
          <span className="text-base font-semibold text-gray-900">Total</span>
          <span className="text-3xl font-bold text-gray-900">
            ${total.toFixed(2)}
          </span>
        </div>
        {/* Payment Button */}
        <button className="w-full py-4 rounded-2xl bg-gradient-to-b from-blue-500 to-blue-600 text-white font-semibold shadow-lg shadow-blue-200 hover:shadow-xl hover:scale-105 active:scale-100 transition-all duration-200">
          Continue to Payment
        </button>
        {/* To Pay Amount */}
        <div className="flex justify-between items-center pt-2">
          <span className="text-sm text-gray-600">To pay</span>
          <span className="text-xl font-bold text-gray-900">
            ${total.toFixed(2)}
          </span>
        </div>
      </div>
    </div>;
}
import React, { useState } from 'react';
import { ServiceGrid } from './components/ServiceGrid';
import { TicketSummary } from './components/TicketSummary';
import { CategorySidebar } from './components/CategorySidebar';
export function App() {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedServices, setSelectedServices] = useState([{
    id: 1,
    name: 'Blowout',
    duration: '45m',
    price: 55.0,
    staff: null
  }, {
    id: 2,
    name: 'Highlights',
    duration: '150m',
    price: 150.0,
    staff: null
  }, {
    id: 3,
    name: 'Highlights',
    duration: '150m',
    price: 150.0,
    staff: null
  }]);
  // Service counts for categories
  const serviceCounts = {
    ALL: 62,
    POPULAR: 6,
    HAIR: 25,
    NAILS: 19,
    SPA: 18
  };
  return <div className="flex h-screen w-full bg-gray-50">
      {/* Category Sidebar */}
      <CategorySidebar selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} serviceCounts={serviceCounts} />
      {/* Main Service Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">New Ticket</h1>
            <p className="text-sm text-gray-500 mt-0.5">#VS4H001PC</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
              Clear
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        {/* Service Grid */}
        <ServiceGrid category={selectedCategory} onAddService={service => setSelectedServices([...selectedServices, service])} />
      </div>
      {/* Ticket Summary Sidebar */}
      <TicketSummary services={selectedServices} onUpdateServices={setSelectedServices} />
    </div>;
}
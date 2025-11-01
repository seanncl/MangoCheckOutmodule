import React, { useMemo, useState } from 'react';
import { ServiceCard } from './ServiceCard';
import { SearchIcon, ScissorsIcon, PaletteIcon, SparklesIcon, WrenchIcon, HandIcon, FootprintsIcon, SprayCanIcon, HammerIcon, FlowerIcon, HeartPulseIcon, LayoutGridIcon, ListIcon } from 'lucide-react';
interface ServiceGridProps {
  category: string;
  onAddService: (service: any) => void;
}
export function ServiceGrid({
  category,
  onAddService
}: ServiceGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCompactView, setIsCompactView] = useState(false);
  const [activeSubcategory, setActiveSubcategory] = useState<string | null>(null);
  const subcategoryConfig: Record<string, {
    label: string;
    icon: any;
    color: string;
  }> = {
    CUTS: {
      label: 'Cuts',
      icon: ScissorsIcon,
      color: 'purple'
    },
    COLOR: {
      label: 'Color',
      icon: PaletteIcon,
      color: 'pink'
    },
    STYLING: {
      label: 'Styling',
      icon: SparklesIcon,
      color: 'blue'
    },
    TREATMENTS: {
      label: 'Treatments',
      icon: WrenchIcon,
      color: 'emerald'
    },
    MANICURE: {
      label: 'Manicure',
      icon: HandIcon,
      color: 'rose'
    },
    PEDICURE: {
      label: 'Pedicure',
      icon: FootprintsIcon,
      color: 'teal'
    },
    GEL: {
      label: 'Gel',
      icon: SprayCanIcon,
      color: 'violet'
    },
    ACRYLIC: {
      label: 'Acrylic',
      icon: HammerIcon,
      color: 'amber'
    },
    FACIAL: {
      label: 'Facials',
      icon: FlowerIcon,
      color: 'green'
    },
    MASSAGE: {
      label: 'Massage',
      icon: HeartPulseIcon,
      color: 'sky'
    },
    BODY: {
      label: 'Body Treatments',
      icon: SparklesIcon,
      color: 'cyan'
    }
  };
  const getSubcategoryColorClasses = (color: string) => {
    const colors = {
      purple: {
        bg: 'bg-purple-50',
        iconBg: 'bg-purple-100',
        icon: 'text-purple-600',
        text: 'text-purple-900',
        count: 'text-purple-500',
        border: 'border-purple-100'
      },
      pink: {
        bg: 'bg-pink-50',
        iconBg: 'bg-pink-100',
        icon: 'text-pink-600',
        text: 'text-pink-900',
        count: 'text-pink-500',
        border: 'border-pink-100'
      },
      blue: {
        bg: 'bg-blue-50',
        iconBg: 'bg-blue-100',
        icon: 'text-blue-600',
        text: 'text-blue-900',
        count: 'text-blue-500',
        border: 'border-blue-100'
      },
      emerald: {
        bg: 'bg-emerald-50',
        iconBg: 'bg-emerald-100',
        icon: 'text-emerald-600',
        text: 'text-emerald-900',
        count: 'text-emerald-500',
        border: 'border-emerald-100'
      },
      rose: {
        bg: 'bg-rose-50',
        iconBg: 'bg-rose-100',
        icon: 'text-rose-600',
        text: 'text-rose-900',
        count: 'text-rose-500',
        border: 'border-rose-100'
      },
      teal: {
        bg: 'bg-teal-50',
        iconBg: 'bg-teal-100',
        icon: 'text-teal-600',
        text: 'text-teal-900',
        count: 'text-teal-500',
        border: 'border-teal-100'
      },
      violet: {
        bg: 'bg-violet-50',
        iconBg: 'bg-violet-100',
        icon: 'text-violet-600',
        text: 'text-violet-900',
        count: 'text-violet-500',
        border: 'border-violet-100'
      },
      amber: {
        bg: 'bg-amber-50',
        iconBg: 'bg-amber-100',
        icon: 'text-amber-600',
        text: 'text-amber-900',
        count: 'text-amber-500',
        border: 'border-amber-100'
      },
      green: {
        bg: 'bg-green-50',
        iconBg: 'bg-green-100',
        icon: 'text-green-600',
        text: 'text-green-900',
        count: 'text-green-500',
        border: 'border-green-100'
      },
      sky: {
        bg: 'bg-sky-50',
        iconBg: 'bg-sky-100',
        icon: 'text-sky-600',
        text: 'text-sky-900',
        count: 'text-sky-500',
        border: 'border-sky-100'
      },
      cyan: {
        bg: 'bg-cyan-50',
        iconBg: 'bg-cyan-100',
        icon: 'text-cyan-600',
        text: 'text-cyan-900',
        count: 'text-cyan-500',
        border: 'border-cyan-100'
      }
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };
  const services = [{
    id: 1,
    name: 'Haircut - Women',
    price: 65.0,
    duration: '45m',
    category: 'HAIR',
    subcategory: 'CUTS'
  }, {
    id: 2,
    name: 'Haircut - Men',
    price: 45.0,
    duration: '30m',
    category: 'HAIR',
    subcategory: 'CUTS'
  }, {
    id: 3,
    name: 'Full Color Treatment with Deep Conditioning',
    price: 120.0,
    duration: '120m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 4,
    name: 'Highlights',
    price: 150.0,
    duration: '150m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 5,
    name: 'Blowout',
    price: 55.0,
    duration: '45m',
    category: 'HAIR',
    subcategory: 'STYLING'
  }, {
    id: 6,
    name: 'Manicure',
    price: 35.0,
    duration: '30m',
    category: 'NAILS',
    subcategory: 'MANICURE'
  }, {
    id: 7,
    name: 'Luxury Spa Pedicure with Paraffin Treatment',
    price: 50.0,
    duration: '60m',
    category: 'NAILS',
    subcategory: 'PEDICURE'
  }, {
    id: 8,
    name: 'Gel Manicure',
    price: 45.0,
    duration: '45m',
    category: 'NAILS',
    subcategory: 'GEL'
  }, {
    id: 9,
    name: 'Acrylic Set',
    price: 75.0,
    duration: '90m',
    category: 'NAILS',
    subcategory: 'ACRYLIC'
  }, {
    id: 10,
    name: 'Facial - Classic',
    price: 85.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'FACIAL'
  }, {
    id: 11,
    name: 'Deep Tissue Massage - 60 minutes',
    price: 95.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'MASSAGE'
  }, {
    id: 12,
    name: 'Massage - 90min',
    price: 130.0,
    duration: '90m',
    category: 'SPA',
    subcategory: 'MASSAGE'
  }, {
    id: 13,
    name: 'Haircut - Child',
    price: 30.0,
    duration: '30m',
    category: 'HAIR',
    subcategory: 'CUTS'
  }, {
    id: 14,
    name: 'Bang Trim',
    price: 15.0,
    duration: '15m',
    category: 'HAIR',
    subcategory: 'CUTS'
  }, {
    id: 15,
    name: 'Buzz Cut',
    price: 25.0,
    duration: '20m',
    category: 'HAIR',
    subcategory: 'CUTS'
  }, {
    id: 16,
    name: 'Balayage',
    price: 180.0,
    duration: '180m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 17,
    name: 'Root Touch-Up',
    price: 75.0,
    duration: '60m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 18,
    name: 'Ombre',
    price: 165.0,
    duration: '150m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 19,
    name: 'Toner',
    price: 45.0,
    duration: '30m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 20,
    name: 'Fashion Color',
    price: 200.0,
    duration: '180m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 63,
    name: 'Partial Highlights',
    price: 120.0,
    duration: '120m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 64,
    name: 'Lowlights',
    price: 135.0,
    duration: '120m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 65,
    name: 'Color Correction',
    price: 250.0,
    duration: '240m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 66,
    name: 'Gloss Treatment',
    price: 55.0,
    duration: '45m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 67,
    name: 'Color Melting',
    price: 175.0,
    duration: '150m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 68,
    name: 'Shadow Root',
    price: 95.0,
    duration: '90m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 69,
    name: 'Dimensional Color',
    price: 160.0,
    duration: '135m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 70,
    name: 'Platinum Blonde',
    price: 280.0,
    duration: '240m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 71,
    name: 'Gray Coverage',
    price: 85.0,
    duration: '75m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 72,
    name: 'Color Refresh',
    price: 65.0,
    duration: '60m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 73,
    name: 'Vivid Red Color',
    price: 190.0,
    duration: '150m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 74,
    name: 'Vivid Blue Color',
    price: 190.0,
    duration: '150m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 75,
    name: 'Vivid Purple Color',
    price: 190.0,
    duration: '150m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 76,
    name: 'Pastel Pink',
    price: 210.0,
    duration: '180m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 77,
    name: 'Money Piece Highlights',
    price: 110.0,
    duration: '90m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 78,
    name: 'Face Framing Highlights',
    price: 105.0,
    duration: '90m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 79,
    name: 'Color Block',
    price: 145.0,
    duration: '120m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 80,
    name: 'Reverse Balayage',
    price: 185.0,
    duration: '165m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 81,
    name: 'Foilayage',
    price: 195.0,
    duration: '180m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 82,
    name: 'Rainbow Color',
    price: 240.0,
    duration: '210m',
    category: 'HAIR',
    subcategory: 'COLOR'
  }, {
    id: 21,
    name: 'Updo',
    price: 85.0,
    duration: '60m',
    category: 'HAIR',
    subcategory: 'STYLING'
  }, {
    id: 22,
    name: 'Braiding',
    price: 65.0,
    duration: '45m',
    category: 'HAIR',
    subcategory: 'STYLING'
  }, {
    id: 23,
    name: 'Curling',
    price: 55.0,
    duration: '45m',
    category: 'HAIR',
    subcategory: 'STYLING'
  }, {
    id: 24,
    name: 'Bridal Hair',
    price: 150.0,
    duration: '90m',
    category: 'HAIR',
    subcategory: 'STYLING'
  }, {
    id: 25,
    name: 'Keratin Treatment',
    price: 250.0,
    duration: '180m',
    category: 'HAIR',
    subcategory: 'TREATMENTS'
  }, {
    id: 26,
    name: 'Deep Conditioning',
    price: 35.0,
    duration: '30m',
    category: 'HAIR',
    subcategory: 'TREATMENTS'
  }, {
    id: 27,
    name: 'Scalp Treatment',
    price: 45.0,
    duration: '30m',
    category: 'HAIR',
    subcategory: 'TREATMENTS'
  }, {
    id: 28,
    name: 'Hair Botox',
    price: 200.0,
    duration: '120m',
    category: 'HAIR',
    subcategory: 'TREATMENTS'
  }, {
    id: 29,
    name: 'Olaplex Treatment',
    price: 55.0,
    duration: '30m',
    category: 'HAIR',
    subcategory: 'TREATMENTS'
  }, {
    id: 30,
    name: 'Permanent Wave',
    price: 120.0,
    duration: '120m',
    category: 'HAIR',
    subcategory: 'TREATMENTS'
  }, {
    id: 31,
    name: 'Express Manicure',
    price: 25.0,
    duration: '20m',
    category: 'NAILS',
    subcategory: 'MANICURE'
  }, {
    id: 32,
    name: 'French Manicure',
    price: 40.0,
    duration: '35m',
    category: 'NAILS',
    subcategory: 'MANICURE'
  }, {
    id: 33,
    name: 'Paraffin Manicure',
    price: 45.0,
    duration: '40m',
    category: 'NAILS',
    subcategory: 'MANICURE'
  }, {
    id: 34,
    name: 'Spa Manicure',
    price: 50.0,
    duration: '45m',
    category: 'NAILS',
    subcategory: 'MANICURE'
  }, {
    id: 35,
    name: 'Express Pedicure',
    price: 35.0,
    duration: '30m',
    category: 'NAILS',
    subcategory: 'PEDICURE'
  }, {
    id: 36,
    name: 'Classic Pedicure',
    price: 45.0,
    duration: '45m',
    category: 'NAILS',
    subcategory: 'PEDICURE'
  }, {
    id: 37,
    name: 'Deluxe Pedicure',
    price: 60.0,
    duration: '60m',
    category: 'NAILS',
    subcategory: 'PEDICURE'
  }, {
    id: 38,
    name: 'French Pedicure',
    price: 55.0,
    duration: '55m',
    category: 'NAILS',
    subcategory: 'PEDICURE'
  }, {
    id: 39,
    name: 'Gel Pedicure',
    price: 65.0,
    duration: '60m',
    category: 'NAILS',
    subcategory: 'GEL'
  }, {
    id: 40,
    name: 'Gel Polish Change',
    price: 35.0,
    duration: '30m',
    category: 'NAILS',
    subcategory: 'GEL'
  }, {
    id: 41,
    name: 'Gel Removal',
    price: 15.0,
    duration: '15m',
    category: 'NAILS',
    subcategory: 'GEL'
  }, {
    id: 42,
    name: 'Acrylic Fill',
    price: 55.0,
    duration: '60m',
    category: 'NAILS',
    subcategory: 'ACRYLIC'
  }, {
    id: 43,
    name: 'Acrylic Removal',
    price: 25.0,
    duration: '30m',
    category: 'NAILS',
    subcategory: 'ACRYLIC'
  }, {
    id: 44,
    name: 'Acrylic Overlay',
    price: 65.0,
    duration: '75m',
    category: 'NAILS',
    subcategory: 'ACRYLIC'
  }, {
    id: 45,
    name: 'Nail Art - Simple',
    price: 10.0,
    duration: '15m',
    category: 'NAILS',
    subcategory: 'MANICURE'
  }, {
    id: 46,
    name: 'Nail Art - Complex',
    price: 25.0,
    duration: '30m',
    category: 'NAILS',
    subcategory: 'MANICURE'
  }, {
    id: 47,
    name: 'European Facial',
    price: 95.0,
    duration: '75m',
    category: 'SPA',
    subcategory: 'FACIAL'
  }, {
    id: 48,
    name: 'Anti-Aging Facial',
    price: 120.0,
    duration: '90m',
    category: 'SPA',
    subcategory: 'FACIAL'
  }, {
    id: 49,
    name: 'Acne Treatment Facial',
    price: 100.0,
    duration: '75m',
    category: 'SPA',
    subcategory: 'FACIAL'
  }, {
    id: 50,
    name: 'Hydrating Facial',
    price: 90.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'FACIAL'
  }, {
    id: 51,
    name: 'Microdermabrasion',
    price: 110.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'FACIAL'
  }, {
    id: 52,
    name: 'Chemical Peel',
    price: 125.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'FACIAL'
  }, {
    id: 53,
    name: 'Swedish Massage - 60 minutes',
    price: 90.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'MASSAGE'
  }, {
    id: 54,
    name: 'Swedish Massage - 90 minutes',
    price: 125.0,
    duration: '90m',
    category: 'SPA',
    subcategory: 'MASSAGE'
  }, {
    id: 55,
    name: 'Hot Stone Massage',
    price: 110.0,
    duration: '75m',
    category: 'SPA',
    subcategory: 'MASSAGE'
  }, {
    id: 56,
    name: 'Aromatherapy Massage',
    price: 100.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'MASSAGE'
  }, {
    id: 57,
    name: 'Couples Massage',
    price: 180.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'MASSAGE'
  }, {
    id: 58,
    name: 'Body Scrub',
    price: 75.0,
    duration: '45m',
    category: 'SPA',
    subcategory: 'BODY'
  }, {
    id: 59,
    name: 'Body Wrap',
    price: 95.0,
    duration: '60m',
    category: 'SPA',
    subcategory: 'BODY'
  }, {
    id: 60,
    name: 'Seaweed Body Treatment',
    price: 110.0,
    duration: '75m',
    category: 'SPA',
    subcategory: 'BODY'
  }, {
    id: 61,
    name: 'Mud Body Treatment',
    price: 105.0,
    duration: '75m',
    category: 'SPA',
    subcategory: 'BODY'
  }, {
    id: 62,
    name: 'Waxing - Full Body',
    price: 150.0,
    duration: '90m',
    category: 'SPA',
    subcategory: 'BODY'
  }];
  // Filter services by category and search
  const filteredServices = useMemo(() => {
    return services.filter(service => {
      const matchesCategory = category === 'ALL' || service.category === category;
      const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [category, searchQuery]);
  // Group services by subcategory
  const groupedServices = useMemo(() => {
    return filteredServices.reduce((acc, service) => {
      const subcat = service.subcategory || 'Other';
      if (!acc[subcat]) {
        acc[subcat] = [];
      }
      acc[subcat].push(service);
      return acc;
    }, {} as Record<string, typeof services>);
  }, [filteredServices]);
  const shouldShowSubcategories = category !== 'ALL' && category !== 'POPULAR' && Object.keys(groupedServices).length > 1;
  const subcategoryOrder = Object.keys(groupedServices).sort();
  const scrollToSubcategory = (subcategory: string) => {
    const element = document.getElementById(`subcategory-${subcategory}`);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      setActiveSubcategory(subcategory);
    }
  };
  return <div className="flex-1 overflow-y-auto bg-gradient-to-b from-gray-50 to-white">
      {/* Enhanced Search Bar with View Toggle */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-2xl">
            <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Search services by name..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200" />
            {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>}
          </div>
          {/* View Toggle */}
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
            <button onClick={() => setIsCompactView(false)} className={`p-2 rounded-md transition-all ${!isCompactView ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} title="Grid View">
              <LayoutGridIcon className="w-5 h-5" />
            </button>
            <button onClick={() => setIsCompactView(true)} className={`p-2 rounded-md transition-all ${isCompactView ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} title="Compact View">
              <ListIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
        {/* Results Count */}
        {searchQuery && <div className="mt-3 text-sm text-gray-600">
            Found{' '}
            <span className="font-semibold text-gray-900">
              {filteredServices.length}
            </span>{' '}
            services
          </div>}
      </div>
      {/* Quick Jump Navigation (only show if subcategories exist) */}
      {shouldShowSubcategories && !searchQuery && <div className="sticky top-[88px] z-10 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-3">
          
        </div>}
      {/* Service Grid with Subcategory Headers */}
      <div className="p-6">
        {shouldShowSubcategories && !searchQuery ?
      // Show grouped by subcategory
      <div className="space-y-12">
            {subcategoryOrder.map(subcategory => {
          const items = groupedServices[subcategory] || [];
          const config = subcategoryConfig[subcategory] || {
            label: subcategory,
            icon: SparklesIcon,
            color: 'blue'
          };
          const SubcategoryIcon = config.icon;
          const colorClasses = getSubcategoryColorClasses(config.color);
          return <div key={subcategory} id={`subcategory-${subcategory}`}>
                  {/* Minimal Subcategory Header with Subtle Color */}
                  <div className="mb-3 flex items-center gap-2 px-1">
                    <SubcategoryIcon className={`w-4 h-4 ${colorClasses.icon}`} />
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${colorClasses.bg}`}>
                      <h3 className={`text-sm font-semibold ${colorClasses.text}`}>
                        {config.label}
                      </h3>
                      <span className={`text-xs font-medium ${colorClasses.count}`}>
                        ({items.length})
                      </span>
                    </div>
                  </div>
                  {/* Services Grid */}
                  <div className={isCompactView ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-2.5'}>
                    {items.map(service => <ServiceCard key={service.id} service={service} onAdd={onAddService} isCompact={isCompactView} categoryColor={config.color} />)}
                  </div>
                </div>;
        })}
          </div> :
      // Show flat grid for ALL, POPULAR, or search results
      <div>
            {searchQuery && filteredServices.length === 0 ? <div className="text-center py-12">
                <SearchIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No services found
                </h3>
                <p className="text-gray-600">Try adjusting your search terms</p>
              </div> : <div className={isCompactView ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-2.5'}>
                {filteredServices.map(service => <ServiceCard key={service.id} service={service} onAdd={onAddService} isCompact={isCompactView} />)}
              </div>}
          </div>}
      </div>
    </div>;
}
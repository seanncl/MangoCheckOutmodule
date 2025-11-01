import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Scissors, 
  Palette, 
  Sparkles, 
  Star, 
  Search, 
  ArrowLeft,
  Waves,
  Smile,
  Wrench,
  Hand,
  Footprints,
  SprayCan,
  Hammer,
  Flower,
  HeartPulse,
  LayoutGrid,
  List,
  Clock,
  Plus
} from "lucide-react";

export interface Service {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  price: number;
  duration: string;
}

export interface StaffMember {
  id: string;
  name: string;
}

interface FullPageServiceSelectorProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  onAddServices: (services: Service[], staffId?: string, staffName?: string) => void;
  staffMembers: StaffMember[];
  activeStaffId?: string | null;
  onBack?: () => void;
}

const SERVICES: Service[] = [
  { id: "1", name: "Haircut - Women", category: "Hair", subcategory: "CUTS", price: 65, duration: "45m" },
  { id: "2", name: "Haircut - Men", category: "Hair", subcategory: "CUTS", price: 45, duration: "30m" },
  { id: "13", name: "Haircut - Child", category: "Hair", subcategory: "CUTS", price: 30, duration: "30m" },
  { id: "14", name: "Bang Trim", category: "Hair", subcategory: "CUTS", price: 15, duration: "15m" },
  { id: "15", name: "Buzz Cut", category: "Hair", subcategory: "CUTS", price: 25, duration: "20m" },
  { id: "3", name: "Full Color Treatment with Deep Conditioning", category: "Hair", subcategory: "COLOR", price: 120, duration: "120m" },
  { id: "4", name: "Highlights", category: "Hair", subcategory: "COLOR", price: 150, duration: "150m" },
  { id: "16", name: "Balayage", category: "Hair", subcategory: "COLOR", price: 180, duration: "180m" },
  { id: "17", name: "Root Touch-Up", category: "Hair", subcategory: "COLOR", price: 75, duration: "60m" },
  { id: "18", name: "Ombre", category: "Hair", subcategory: "COLOR", price: 165, duration: "150m" },
  { id: "19", name: "Toner", category: "Hair", subcategory: "COLOR", price: 45, duration: "30m" },
  { id: "20", name: "Fashion Color", category: "Hair", subcategory: "COLOR", price: 200, duration: "180m" },
  { id: "63", name: "Partial Highlights", category: "Hair", subcategory: "COLOR", price: 120, duration: "120m" },
  { id: "64", name: "Lowlights", category: "Hair", subcategory: "COLOR", price: 135, duration: "120m" },
  { id: "65", name: "Color Correction", category: "Hair", subcategory: "COLOR", price: 250, duration: "240m" },
  { id: "66", name: "Gloss Treatment", category: "Hair", subcategory: "COLOR", price: 55, duration: "45m" },
  { id: "67", name: "Color Melting", category: "Hair", subcategory: "COLOR", price: 175, duration: "150m" },
  { id: "68", name: "Shadow Root", category: "Hair", subcategory: "COLOR", price: 95, duration: "90m" },
  { id: "69", name: "Dimensional Color", category: "Hair", subcategory: "COLOR", price: 160, duration: "135m" },
  { id: "70", name: "Platinum Blonde", category: "Hair", subcategory: "COLOR", price: 280, duration: "240m" },
  { id: "71", name: "Gray Coverage", category: "Hair", subcategory: "COLOR", price: 85, duration: "75m" },
  { id: "72", name: "Color Refresh", category: "Hair", subcategory: "COLOR", price: 65, duration: "60m" },
  { id: "73", name: "Vivid Red Color", category: "Hair", subcategory: "COLOR", price: 190, duration: "150m" },
  { id: "74", name: "Vivid Blue Color", category: "Hair", subcategory: "COLOR", price: 190, duration: "150m" },
  { id: "75", name: "Vivid Purple Color", category: "Hair", subcategory: "COLOR", price: 190, duration: "150m" },
  { id: "76", name: "Pastel Pink", category: "Hair", subcategory: "COLOR", price: 210, duration: "180m" },
  { id: "77", name: "Money Piece Highlights", category: "Hair", subcategory: "COLOR", price: 110, duration: "90m" },
  { id: "78", name: "Face Framing Highlights", category: "Hair", subcategory: "COLOR", price: 105, duration: "90m" },
  { id: "79", name: "Color Block", category: "Hair", subcategory: "COLOR", price: 145, duration: "120m" },
  { id: "80", name: "Reverse Balayage", category: "Hair", subcategory: "COLOR", price: 185, duration: "165m" },
  { id: "81", name: "Foilayage", category: "Hair", subcategory: "COLOR", price: 195, duration: "180m" },
  { id: "82", name: "Rainbow Color", category: "Hair", subcategory: "COLOR", price: 240, duration: "210m" },
  { id: "5", name: "Blowout", category: "Hair", subcategory: "STYLING", price: 55, duration: "45m" },
  { id: "21", name: "Updo", category: "Hair", subcategory: "STYLING", price: 85, duration: "60m" },
  { id: "22", name: "Braiding", category: "Hair", subcategory: "STYLING", price: 65, duration: "45m" },
  { id: "23", name: "Curling", category: "Hair", subcategory: "STYLING", price: 55, duration: "45m" },
  { id: "24", name: "Bridal Hair", category: "Hair", subcategory: "STYLING", price: 150, duration: "90m" },
  { id: "25", name: "Keratin Treatment", category: "Hair", subcategory: "TREATMENTS", price: 250, duration: "180m" },
  { id: "26", name: "Deep Conditioning", category: "Hair", subcategory: "TREATMENTS", price: 35, duration: "30m" },
  { id: "27", name: "Scalp Treatment", category: "Hair", subcategory: "TREATMENTS", price: 45, duration: "30m" },
  { id: "28", name: "Hair Botox", category: "Hair", subcategory: "TREATMENTS", price: 200, duration: "120m" },
  { id: "29", name: "Olaplex Treatment", category: "Hair", subcategory: "TREATMENTS", price: 55, duration: "30m" },
  { id: "30", name: "Permanent Wave", category: "Hair", subcategory: "TREATMENTS", price: 120, duration: "120m" },
  { id: "6", name: "Manicure", category: "Nails", subcategory: "MANICURE", price: 35, duration: "30m" },
  { id: "31", name: "Express Manicure", category: "Nails", subcategory: "MANICURE", price: 25, duration: "20m" },
  { id: "32", name: "French Manicure", category: "Nails", subcategory: "MANICURE", price: 40, duration: "35m" },
  { id: "33", name: "Paraffin Manicure", category: "Nails", subcategory: "MANICURE", price: 45, duration: "40m" },
  { id: "34", name: "Spa Manicure", category: "Nails", subcategory: "MANICURE", price: 50, duration: "45m" },
  { id: "45", name: "Nail Art - Simple", category: "Nails", subcategory: "MANICURE", price: 10, duration: "15m" },
  { id: "46", name: "Nail Art - Complex", category: "Nails", subcategory: "MANICURE", price: 25, duration: "30m" },
  { id: "7", name: "Luxury Spa Pedicure with Paraffin Treatment", category: "Nails", subcategory: "PEDICURE", price: 50, duration: "60m" },
  { id: "35", name: "Express Pedicure", category: "Nails", subcategory: "PEDICURE", price: 35, duration: "30m" },
  { id: "36", name: "Classic Pedicure", category: "Nails", subcategory: "PEDICURE", price: 45, duration: "45m" },
  { id: "37", name: "Deluxe Pedicure", category: "Nails", subcategory: "PEDICURE", price: 60, duration: "60m" },
  { id: "38", name: "French Pedicure", category: "Nails", subcategory: "PEDICURE", price: 55, duration: "55m" },
  { id: "8", name: "Gel Manicure", category: "Nails", subcategory: "GEL", price: 45, duration: "45m" },
  { id: "39", name: "Gel Pedicure", category: "Nails", subcategory: "GEL", price: 65, duration: "60m" },
  { id: "40", name: "Gel Polish Change", category: "Nails", subcategory: "GEL", price: 35, duration: "30m" },
  { id: "41", name: "Gel Removal", category: "Nails", subcategory: "GEL", price: 15, duration: "15m" },
  { id: "9", name: "Acrylic Set", category: "Nails", subcategory: "ACRYLIC", price: 75, duration: "90m" },
  { id: "42", name: "Acrylic Fill", category: "Nails", subcategory: "ACRYLIC", price: 55, duration: "60m" },
  { id: "43", name: "Acrylic Removal", category: "Nails", subcategory: "ACRYLIC", price: 25, duration: "30m" },
  { id: "44", name: "Acrylic Overlay", category: "Nails", subcategory: "ACRYLIC", price: 65, duration: "75m" },
  { id: "10", name: "Facial - Classic", category: "Spa", subcategory: "FACIAL", price: 85, duration: "60m" },
  { id: "47", name: "European Facial", category: "Spa", subcategory: "FACIAL", price: 95, duration: "75m" },
  { id: "48", name: "Anti-Aging Facial", category: "Spa", subcategory: "FACIAL", price: 120, duration: "90m" },
  { id: "49", name: "Acne Treatment Facial", category: "Spa", subcategory: "FACIAL", price: 100, duration: "75m" },
  { id: "50", name: "Hydrating Facial", category: "Spa", subcategory: "FACIAL", price: 90, duration: "60m" },
  { id: "51", name: "Microdermabrasion", category: "Spa", subcategory: "FACIAL", price: 110, duration: "60m" },
  { id: "52", name: "Chemical Peel", category: "Spa", subcategory: "FACIAL", price: 125, duration: "60m" },
  { id: "11", name: "Deep Tissue Massage - 60 minutes", category: "Spa", subcategory: "MASSAGE", price: 95, duration: "60m" },
  { id: "12", name: "Massage - 90min", category: "Spa", subcategory: "MASSAGE", price: 130, duration: "90m" },
  { id: "53", name: "Swedish Massage - 60 minutes", category: "Spa", subcategory: "MASSAGE", price: 90, duration: "60m" },
  { id: "54", name: "Swedish Massage - 90 minutes", category: "Spa", subcategory: "MASSAGE", price: 125, duration: "90m" },
  { id: "55", name: "Hot Stone Massage", category: "Spa", subcategory: "MASSAGE", price: 110, duration: "75m" },
  { id: "56", name: "Aromatherapy Massage", category: "Spa", subcategory: "MASSAGE", price: 100, duration: "60m" },
  { id: "57", name: "Couples Massage", category: "Spa", subcategory: "MASSAGE", price: 180, duration: "60m" },
  { id: "58", name: "Body Scrub", category: "Spa", subcategory: "BODY", price: 75, duration: "45m" },
  { id: "59", name: "Body Wrap", category: "Spa", subcategory: "BODY", price: 95, duration: "60m" },
  { id: "60", name: "Seaweed Body Treatment", category: "Spa", subcategory: "BODY", price: 110, duration: "75m" },
  { id: "61", name: "Mud Body Treatment", category: "Spa", subcategory: "BODY", price: 105, duration: "75m" },
  { id: "62", name: "Waxing - Full Body", category: "Spa", subcategory: "BODY", price: 150, duration: "90m" },
];

const POPULAR_SERVICES = [
  "1", "2", "6", "7", "10", "11"
];

const CATEGORIES = [
  { id: "all", name: "ALL", label: "All Services", icon: Sparkles, color: "blue" },
  { id: "popular", name: "POPULAR", label: "Popular", icon: Star, color: "amber" },
  { id: "Hair", name: "HAIR", label: "Hair", icon: Scissors, color: "purple" },
  { id: "Nails", name: "NAILS", label: "Nails", icon: Smile, color: "pink" },
  { id: "Spa", name: "SPA", label: "Spa", icon: Waves, color: "teal" },
];

const SUBCATEGORY_CONFIG: Record<string, { label: string; icon: any; color: string }> = {
  CUTS: { label: "Cuts", icon: Scissors, color: "purple" },
  COLOR: { label: "Color", icon: Palette, color: "pink" },
  STYLING: { label: "Styling", icon: Sparkles, color: "blue" },
  TREATMENTS: { label: "Treatments", icon: Wrench, color: "emerald" },
  MANICURE: { label: "Manicure", icon: Hand, color: "rose" },
  PEDICURE: { label: "Pedicure", icon: Footprints, color: "teal" },
  GEL: { label: "Gel", icon: SprayCan, color: "violet" },
  ACRYLIC: { label: "Acrylic", icon: Hammer, color: "amber" },
  FACIAL: { label: "Facials", icon: Flower, color: "green" },
  MASSAGE: { label: "Massage", icon: HeartPulse, color: "sky" },
  BODY: { label: "Body Treatments", icon: Sparkles, color: "cyan" },
};

interface CategoryListProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  serviceCounts?: Record<string, number>;
}

export function CategoryList({ 
  selectedCategory, 
  onSelectCategory, 
  serviceCounts 
}: CategoryListProps) {
  // Compute service counts as fallback
  const defaultServiceCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: SERVICES.length,
      popular: POPULAR_SERVICES.length,
    };
    
    SERVICES.forEach((service) => {
      counts[service.category] = (counts[service.category] || 0) + 1;
    });
    
    return counts;
  }, []);

  // Use provided counts or fall back to computed counts - ensure it's never undefined
  const finalServiceCounts = serviceCounts || defaultServiceCounts;
  const getColorClasses = (color: string, isSelected: boolean) => {
    const colors = {
      blue: {
        bg: isSelected ? "bg-blue-50" : "bg-white",
        border: isSelected ? "border-blue-500" : "border-gray-200",
        text: isSelected ? "text-blue-700" : "text-gray-700",
        icon: isSelected ? "text-blue-600" : "text-gray-400",
        iconBg: isSelected ? "bg-blue-100" : "bg-gray-100",
        count: isSelected ? "text-blue-600 bg-blue-100" : "text-gray-500 bg-gray-100",
        shadow: isSelected ? "shadow-lg shadow-blue-100" : "shadow-sm",
      },
      amber: {
        bg: isSelected ? "bg-amber-50" : "bg-white",
        border: isSelected ? "border-amber-500" : "border-gray-200",
        text: isSelected ? "text-amber-700" : "text-gray-700",
        icon: isSelected ? "text-amber-600" : "text-gray-400",
        iconBg: isSelected ? "bg-amber-100" : "bg-gray-100",
        count: isSelected ? "text-amber-600 bg-amber-100" : "text-gray-500 bg-gray-100",
        shadow: isSelected ? "shadow-lg shadow-amber-100" : "shadow-sm",
      },
      purple: {
        bg: isSelected ? "bg-purple-50" : "bg-white",
        border: isSelected ? "border-purple-500" : "border-gray-200",
        text: isSelected ? "text-purple-700" : "text-gray-700",
        icon: isSelected ? "text-purple-600" : "text-gray-400",
        iconBg: isSelected ? "bg-purple-100" : "bg-gray-100",
        count: isSelected ? "text-purple-600 bg-purple-100" : "text-gray-500 bg-gray-100",
        shadow: isSelected ? "shadow-lg shadow-purple-100" : "shadow-sm",
      },
      pink: {
        bg: isSelected ? "bg-pink-50" : "bg-white",
        border: isSelected ? "border-pink-500" : "border-gray-200",
        text: isSelected ? "text-pink-700" : "text-gray-700",
        icon: isSelected ? "text-pink-600" : "text-gray-400",
        iconBg: isSelected ? "bg-pink-100" : "bg-gray-100",
        count: isSelected ? "text-pink-600 bg-pink-100" : "text-gray-500 bg-gray-100",
        shadow: isSelected ? "shadow-lg shadow-pink-100" : "shadow-sm",
      },
      teal: {
        bg: isSelected ? "bg-teal-50" : "bg-white",
        border: isSelected ? "border-teal-500" : "border-gray-200",
        text: isSelected ? "text-teal-700" : "text-gray-700",
        icon: isSelected ? "text-teal-600" : "text-gray-400",
        iconBg: isSelected ? "bg-teal-100" : "bg-gray-100",
        count: isSelected ? "text-teal-600 bg-teal-100" : "text-gray-500 bg-gray-100",
        shadow: isSelected ? "shadow-lg shadow-teal-100" : "shadow-sm",
      },
    };
    return colors[color as keyof typeof colors];
  };

  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto">
      {CATEGORIES.map((category) => {
        const Icon = category.icon;
        const isActive = selectedCategory === category.id;
        const count = finalServiceCounts[category.id] || 0;
        const colorClasses = getColorClasses(category.color, isActive);

        return (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={`
              w-full flex items-center gap-4
              px-5 py-5 rounded-2xl
              border-2 ${colorClasses.border}
              ${colorClasses.bg}
              ${colorClasses.shadow}
              hover:scale-105 hover:shadow-xl
              transition-all duration-300
              group
            `}
            data-testid={`button-category-${category.id}`}
          >
            <div className={`
              w-14 h-14 rounded-xl ${colorClasses.iconBg}
              flex items-center justify-center
              flex-shrink-0
              transition-transform duration-300
              group-hover:scale-110
            `}>
              <Icon className={`w-7 h-7 ${colorClasses.icon}`} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <span className={`
                text-lg font-bold ${colorClasses.text}
                block truncate
              `}>
                {category.label}
              </span>
              <span className="text-sm text-gray-500 block mt-0.5">
                {count} {count === 1 ? "service" : "services"}
              </span>
            </div>
            <span className={`
              text-base font-bold ${colorClasses.count}
              px-4 py-2 rounded-xl
              flex-shrink-0
            `}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function FullPageServiceSelector({
  selectedCategory,
  onSelectCategory,
  onAddServices,
  staffMembers,
  activeStaffId,
  onBack,
}: FullPageServiceSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCompactView, setIsCompactView] = useState(false);
  const [activeSubcategory, setActiveSubcategory] = useState<string | null>(null);
  
  const activeStaff = activeStaffId 
    ? staffMembers.find(s => s.id === activeStaffId)
    : null;
  
  const getStaffInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Calculate service counts
  const serviceCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: SERVICES.length,
      popular: POPULAR_SERVICES.length,
    };
    
    SERVICES.forEach((service) => {
      counts[service.category] = (counts[service.category] || 0) + 1;
    });
    
    return counts;
  }, []);

  // Filter services
  const filteredServices = useMemo(() => {
    return SERVICES.filter((service) => {
      const matchesSearch =
        service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.category.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesCategory = false;
      if (selectedCategory === "all") {
        matchesCategory = true;
      } else if (selectedCategory === "popular") {
        matchesCategory = POPULAR_SERVICES.includes(service.id);
      } else {
        matchesCategory = service.category === selectedCategory;
      }

      const matchesSubcategory = !activeSubcategory || service.subcategory === activeSubcategory;

      return matchesSearch && matchesCategory && matchesSubcategory;
    });
  }, [selectedCategory, searchQuery, activeSubcategory]);

  // Group services by subcategory
  const groupedServices = useMemo(() => {
    const groups: Record<string, Service[]> = {};
    filteredServices.forEach((service) => {
      const subcat = service.subcategory || "Other";
      if (!groups[subcat]) {
        groups[subcat] = [];
      }
      groups[subcat].push(service);
    });
    return groups;
  }, [filteredServices]);

  // Get subcategories for current category
  const availableSubcategories = useMemo(() => {
    if (selectedCategory === "all" || selectedCategory === "popular" || searchQuery) {
      return [];
    }
    return Object.keys(groupedServices).map(subcat => ({
      id: subcat,
      ...SUBCATEGORY_CONFIG[subcat],
      count: groupedServices[subcat].length,
    }));
  }, [selectedCategory, groupedServices, searchQuery]);

  const handleServiceClick = (service: Service) => {
    onAddServices([service]);
  };

  const getSubcategoryColor = (color: string) => {
    const colors = {
      purple: { bg: "bg-purple-50", iconBg: "bg-purple-100", icon: "text-purple-600", text: "text-purple-900", count: "text-purple-500", border: "border-purple-100" },
      pink: { bg: "bg-pink-50", iconBg: "bg-pink-100", icon: "text-pink-600", text: "text-pink-900", count: "text-pink-500", border: "border-pink-100" },
      blue: { bg: "bg-blue-50", iconBg: "bg-blue-100", icon: "text-blue-600", text: "text-blue-900", count: "text-blue-500", border: "border-blue-100" },
      emerald: { bg: "bg-emerald-50", iconBg: "bg-emerald-100", icon: "text-emerald-600", text: "text-emerald-900", count: "text-emerald-500", border: "border-emerald-100" },
      rose: { bg: "bg-rose-50", iconBg: "bg-rose-100", icon: "text-rose-600", text: "text-rose-900", count: "text-rose-500", border: "border-rose-100" },
      teal: { bg: "bg-teal-50", iconBg: "bg-teal-100", icon: "text-teal-600", text: "text-teal-900", count: "text-teal-500", border: "border-teal-100" },
      violet: { bg: "bg-violet-50", iconBg: "bg-violet-100", icon: "text-violet-600", text: "text-violet-900", count: "text-violet-500", border: "border-violet-100" },
      amber: { bg: "bg-amber-50", iconBg: "bg-amber-100", icon: "text-amber-600", text: "text-amber-900", count: "text-amber-500", border: "border-amber-100" },
      green: { bg: "bg-green-50", iconBg: "bg-green-100", icon: "text-green-600", text: "text-green-900", count: "text-green-500", border: "border-green-100" },
      sky: { bg: "bg-sky-50", iconBg: "bg-sky-100", icon: "text-sky-600", text: "text-sky-900", count: "text-sky-500", border: "border-sky-100" },
      cyan: { bg: "bg-cyan-50", iconBg: "bg-cyan-100", icon: "text-cyan-600", text: "text-cyan-900", count: "text-cyan-500", border: "border-cyan-100" },
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getServiceCardColor = (subcategory: string) => {
    const config = SUBCATEGORY_CONFIG[subcategory];
    if (!config) return undefined;
    return config.color;
  };

  const renderServiceCard = (service: Service) => {
    const categoryColor = getServiceCardColor(service.subcategory);
    
    const getColorClasses = (color?: string) => {
      if (!color) {
        return {
          bgGradient: "from-white to-gray-50",
          border: "border-gray-200",
          hoverBorder: "hover:border-gray-300",
          iconBg: "bg-gray-100",
          icon: "text-gray-600",
          hoverIconBg: "group-hover:bg-gray-200",
          durationBg: "bg-gray-100",
        };
      }
      const colors = {
        purple: { bgGradient: "from-purple-50/50 to-white", border: "border-purple-200", hoverBorder: "hover:border-purple-300", iconBg: "bg-purple-100", icon: "text-purple-600", hoverIconBg: "group-hover:bg-purple-200", durationBg: "bg-purple-50" },
        pink: { bgGradient: "from-pink-50/50 to-white", border: "border-pink-200", hoverBorder: "hover:border-pink-300", iconBg: "bg-pink-100", icon: "text-pink-600", hoverIconBg: "group-hover:bg-pink-200", durationBg: "bg-pink-50" },
        blue: { bgGradient: "from-blue-50/50 to-white", border: "border-blue-200", hoverBorder: "hover:border-blue-300", iconBg: "bg-blue-100", icon: "text-blue-600", hoverIconBg: "group-hover:bg-blue-200", durationBg: "bg-blue-50" },
        emerald: { bgGradient: "from-emerald-50/50 to-white", border: "border-emerald-200", hoverBorder: "hover:border-emerald-300", iconBg: "bg-emerald-100", icon: "text-emerald-600", hoverIconBg: "group-hover:bg-emerald-200", durationBg: "bg-emerald-50" },
        rose: { bgGradient: "from-rose-50/50 to-white", border: "border-rose-200", hoverBorder: "hover:border-rose-300", iconBg: "bg-rose-100", icon: "text-rose-600", hoverIconBg: "group-hover:bg-rose-200", durationBg: "bg-rose-50" },
        teal: { bgGradient: "from-teal-50/50 to-white", border: "border-teal-200", hoverBorder: "hover:border-teal-300", iconBg: "bg-teal-100", icon: "text-teal-600", hoverIconBg: "group-hover:bg-teal-200", durationBg: "bg-teal-50" },
        violet: { bgGradient: "from-violet-50/50 to-white", border: "border-violet-200", hoverBorder: "hover:border-violet-300", iconBg: "bg-violet-100", icon: "text-violet-600", hoverIconBg: "group-hover:bg-violet-200", durationBg: "bg-violet-50" },
        amber: { bgGradient: "from-amber-50/50 to-white", border: "border-amber-200", hoverBorder: "hover:border-amber-300", iconBg: "bg-amber-100", icon: "text-amber-600", hoverIconBg: "group-hover:bg-amber-200", durationBg: "bg-amber-50" },
        green: { bgGradient: "from-green-50/50 to-white", border: "border-green-200", hoverBorder: "hover:border-green-300", iconBg: "bg-green-100", icon: "text-green-600", hoverIconBg: "group-hover:bg-green-200", durationBg: "bg-green-50" },
        sky: { bgGradient: "from-sky-50/50 to-white", border: "border-sky-200", hoverBorder: "hover:border-sky-300", iconBg: "bg-sky-100", icon: "text-sky-600", hoverIconBg: "group-hover:bg-sky-200", durationBg: "bg-sky-50" },
        cyan: { bgGradient: "from-cyan-50/50 to-white", border: "border-cyan-200", hoverBorder: "hover:border-cyan-300", iconBg: "bg-cyan-100", icon: "text-cyan-600", hoverIconBg: "group-hover:bg-cyan-200", durationBg: "bg-cyan-50" },
      };
      return colors[color as keyof typeof colors] || colors.blue;
    };

    const colorClasses = getColorClasses(categoryColor);

    if (isCompactView) {
      return (
        <button
          key={service.id}
          onClick={() => handleServiceClick(service)}
          className={`
            group flex items-center gap-3 p-3 rounded-xl
            bg-gradient-to-br ${colorClasses.bgGradient}
            border-2 ${colorClasses.border}
            transition-all duration-200
            ${colorClasses.hoverBorder} hover:shadow-md hover:scale-[1.02]
            active:scale-100
            text-left
          `}
          data-testid={`card-service-full-${service.id}`}
        >
          <div className={`w-8 h-8 rounded-lg ${colorClasses.iconBg} flex items-center justify-center flex-shrink-0 ${colorClasses.hoverIconBg} transition-colors`}>
            <Plus className={`w-4 h-4 ${colorClasses.icon}`} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-gray-900 truncate group-hover:text-gray-800">
              {service.name}
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {service.duration}
              </span>
            </div>
          </div>
          <div className="text-base font-bold text-gray-900 flex-shrink-0">
            ${service.price.toFixed(2)}
          </div>
        </button>
      );
    }

    return (
      <button
        key={service.id}
        onClick={() => handleServiceClick(service)}
        className={`
          group relative p-3.5 rounded-2xl
          bg-gradient-to-br ${colorClasses.bgGradient}
          border-2 ${colorClasses.border}
          transition-all duration-300 ease-out
          hover:scale-105 hover:shadow-2xl ${colorClasses.hoverBorder}
          active:scale-100
          text-left overflow-hidden
          min-h-[125px]
        `}
        style={{
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8), inset 0 -1px 0 rgba(0, 0, 0, 0.05)",
        }}
        data-testid={`card-service-full-${service.id}`}
      >
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.06)",
          }}
        />
        <div className="relative z-10 flex flex-col h-full justify-between gap-2.5">
          <h3 className="text-sm font-bold text-gray-900 leading-tight group-hover:text-gray-800 transition-colors line-clamp-3">
            {service.name}
          </h3>
          <div className={`flex items-center gap-1.5 text-xs text-gray-600 ${colorClasses.durationBg} px-2.5 py-1 rounded-lg w-fit`}>
            <Clock className="w-3.5 h-3.5" />
            <span className="font-semibold">{service.duration}</span>
          </div>
          <div className="inline-flex items-center self-start">
            <div
              className="
                px-3.5 py-1.5 rounded-xl
                bg-gradient-to-br from-blue-500 to-blue-600
                text-white font-bold text-base
                transition-all duration-300
                group-hover:scale-110 group-hover:shadow-lg
              "
              style={{
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)",
              }}
            >
              ${service.price.toFixed(2)}
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-8 h-8 overflow-hidden">
          <div
            className="absolute top-0 right-0 w-10 h-10 bg-gradient-to-br from-white/60 to-white/20 transform rotate-45 translate-x-3 -translate-y-3"
            style={{
              boxShadow: "-2px 2px 4px rgba(0, 0, 0, 0.1)",
            }}
          />
        </div>
        <div className="absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-50" />
      </button>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Sticky Header with Back Button - Mobile */}
      <div className="sticky top-0 z-50 bg-background border-b md:hidden mb-3">
        <div className="flex items-center gap-3 px-4 py-3">
          {onBack && (
            <Button
              size="icon"
              variant="ghost"
              onClick={onBack}
              className="flex-shrink-0 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              data-testid="button-back-service-selector"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <h2 className="text-lg font-semibold flex-1">Select Service</h2>
        </div>
      </div>

      {/* Active Staff Indicator */}
      {activeStaff && (
        <div className="mb-3 bg-gradient-to-r from-primary to-primary/90 rounded-lg px-4 py-3 flex items-center gap-3">
          <Avatar className="h-9 w-9 ring-2 ring-white/30">
            <AvatarFallback className="bg-white text-primary font-bold text-sm">
              {getStaffInitials(activeStaff.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="text-xs font-semibold text-white/90 tracking-wide uppercase">
              Adding Services To
            </p>
            <p className="text-base font-bold text-white">
              {activeStaff.name}
            </p>
          </div>
          <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
        </div>
      )}
      
      {/* Search Bar with View Toggle */}
      <div className="mb-3">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              className="pl-8 h-11 text-sm border-[0.5px]"
              data-testid="input-search-service-full"
            />
          </div>
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsCompactView(false)}
              className={`h-9 w-9 ${!isCompactView ? "bg-white shadow-sm text-blue-600" : "text-gray-500"}`}
              title="Grid View"
              data-testid="button-view-grid"
            >
              <LayoutGrid className="h-5 w-5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsCompactView(true)}
              className={`h-9 w-9 ${isCompactView ? "bg-white shadow-sm text-blue-600" : "text-gray-500"}`}
              title="Compact View"
              data-testid="button-view-list"
            >
              <List className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Subcategory Filter Bar */}
      {availableSubcategories.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <Button
              size="sm"
              variant={!activeSubcategory ? "default" : "outline"}
              onClick={() => setActiveSubcategory(null)}
              className="flex-shrink-0"
              data-testid="button-subcategory-all"
            >
              All
            </Button>
            {availableSubcategories.map((subcat) => {
              const Icon = subcat.icon;
              const colorClasses = getSubcategoryColor(subcat.color);
              const isActive = activeSubcategory === subcat.id;
              
              return (
                <Button
                  key={subcat.id}
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveSubcategory(isActive ? null : subcat.id)}
                  className={`flex-shrink-0 gap-2 ${
                    isActive ? `${colorClasses.bg} ${colorClasses.border} border-2` : ""
                  }`}
                  data-testid={`button-subcategory-${subcat.id}`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? colorClasses.icon : ""}`} />
                  <span>{subcat.label}</span>
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                    {subcat.count}
                  </Badge>
                </Button>
              );
            })}
          </div>
        </div>
      )}

      {/* Services Grid */}
      <div className="flex-1 overflow-y-auto">
        {filteredServices.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">No services found</p>
          </Card>
        ) : (
          <div className={
            isCompactView 
              ? "grid grid-cols-1 gap-2 pb-4"
              : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 pb-4"
          }>
            {filteredServices.map((service) => renderServiceCard(service))}
          </div>
        )}
      </div>
    </div>
  );
}

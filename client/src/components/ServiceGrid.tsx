import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Scissors, Palette, Sparkles, Users, Star, Check, Plus } from "lucide-react";

export interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  duration: number;
}

export interface StaffMember {
  id: string;
  name: string;
}

interface ServiceGridProps {
  onAddServices: (services: Service[], staffId?: string, staffName?: string) => void;
  staffMembers?: StaffMember[];
}

const SERVICES: Service[] = [
  { id: "1", name: "Haircut - Women", category: "Hair", price: 65, duration: 60 },
  { id: "2", name: "Haircut - Men", category: "Hair", price: 45, duration: 45 },
  { id: "3", name: "Color - Full", category: "Hair", price: 120, duration: 120 },
  { id: "4", name: "Highlights", category: "Hair", price: 150, duration: 150 },
  { id: "5", name: "Blowout", category: "Hair", price: 55, duration: 45 },
  { id: "6", name: "Manicure", category: "Nails", price: 35, duration: 30 },
  { id: "7", name: "Pedicure", category: "Nails", price: 50, duration: 45 },
  { id: "8", name: "Gel Manicure", category: "Nails", price: 45, duration: 45 },
  { id: "9", name: "Acrylic Set", category: "Nails", price: 75, duration: 90 },
  { id: "10", name: "Facial - Classic", category: "Spa", price: 85, duration: 60 },
  { id: "11", name: "Massage - 60min", category: "Spa", price: 95, duration: 60 },
  { id: "12", name: "Massage - 90min", category: "Spa", price: 130, duration: 90 },
];

const POPULAR_SERVICES = [
  { id: "1", name: "Haircut - Women", category: "Hair", price: 65, duration: 60 },
  { id: "2", name: "Haircut - Men", category: "Hair", price: 45, duration: 45 },
  { id: "6", name: "Manicure", category: "Nails", price: 35, duration: 30 },
  { id: "7", name: "Pedicure", category: "Nails", price: 50, duration: 45 },
  { id: "10", name: "Facial - Classic", category: "Spa", price: 85, duration: 60 },
  { id: "11", name: "Massage - 60min", category: "Spa", price: 95, duration: 60 },
];

const CATEGORIES = [
  { id: "all", name: "All", icon: Sparkles },
  { id: "popular", name: "Popular", icon: Star },
  { id: "Hair", name: "Hair", icon: Scissors },
  { id: "Nails", name: "Nails", icon: Palette },
  { id: "Spa", name: "Spa", icon: Users },
];

export default function ServiceGrid({ onAddServices, staffMembers = [] }: ServiceGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");

  const filteredServices = SERVICES.filter((service) => {
    const matchesSearch =
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesCategory = false;
    if (selectedCategory === "all") {
      matchesCategory = true;
    } else if (selectedCategory === "popular") {
      matchesCategory = POPULAR_SERVICES.some(ps => ps.id === service.id);
    } else {
      matchesCategory = service.category === selectedCategory;
    }
    
    return matchesSearch && matchesCategory;
  });

  const toggleService = (service: Service) => {
    const isSelected = selectedServices.some(s => s.id === service.id);
    if (isSelected) {
      setSelectedServices(selectedServices.filter(s => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const handleAddServices = () => {
    if (selectedServices.length > 0) {
      const staff = staffMembers.find(s => s.id === selectedStaffId);
      onAddServices(selectedServices, staff?.id, staff?.name);
      setSelectedServices([]);
      setSelectedStaffId("");
    }
  };

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-shrink-0 mb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="pl-8 h-10 sm:h-8 text-sm border-[0.5px]"
            data-testid="input-search-service"
          />
        </div>
      </div>

      <div className="flex-shrink-0 mb-2">
        <div className="w-full h-10 sm:h-9 p-0.5 bg-muted rounded-md grid grid-cols-5 gap-0.5">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`h-full px-1 sm:px-2 text-xs gap-1 sm:gap-1.5 rounded-sm flex items-center justify-center font-medium transition-colors ${
                  isActive
                    ? 'bg-background shadow-sm'
                    : 'hover-elevate'
                }`}
                data-testid={`tab-category-${category.id}`}
              >
                <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="hidden sm:inline truncate">{category.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        {filteredServices.length === 0 ? (
          <Card className="p-8 sm:p-12 text-center">
            <div className="flex flex-col items-center gap-4 max-w-sm mx-auto">
              <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Search className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-base sm:text-lg">No Services Found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? `No results for "${searchQuery}"` : "Try selecting a different category"}
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pb-4">
            {filteredServices.map((service) => {
              const isSelected = selectedServices.some(s => s.id === service.id);
              return (
                <Card
                  key={service.id}
                  className={`p-2.5 sm:p-3 hover-elevate active-elevate-2 cursor-pointer relative transition-all min-h-[72px] sm:min-h-0 ${
                    isSelected ? 'ring-2 ring-primary shadow-sm' : ''
                  }`}
                  onClick={() => toggleService(service)}
                  data-testid={`card-service-${service.id}`}
                >
                  {isSelected && (
                    <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                  )}
                  <div className="pr-5 sm:pr-6">
                    <h4 className="font-medium text-xs sm:text-sm mb-0.5 line-clamp-2 sm:line-clamp-1">{service.name}</h4>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {service.duration} min
                      </span>
                      <span className="font-semibold">${service.price}</span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {selectedServices.length > 0 && (
        <div className="flex-shrink-0 fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg p-3 space-y-2 lg:relative lg:bottom-auto lg:mt-2 lg:shadow-none lg:border-t-0 lg:p-0 z-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="h-6 px-2 text-xs font-semibold">
                {selectedServices.length}
              </Badge>
              <span className="font-bold text-base">${totalPrice.toFixed(2)}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedServices([]);
              }}
              className="h-8 px-2 text-xs"
              data-testid="button-clear-selection"
            >
              Clear
            </Button>
          </div>

          {staffMembers.length > 0 && (
            <Select value={selectedStaffId} onValueChange={setSelectedStaffId}>
              <SelectTrigger className="h-11 sm:h-9 text-sm" data-testid="select-staff-assignment">
                <SelectValue placeholder="Assign to staff (optional)" />
              </SelectTrigger>
              <SelectContent>
                {staffMembers.map((staff) => (
                  <SelectItem key={staff.id} value={staff.id}>
                    {staff.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Button
            className="w-full h-12 sm:h-10 text-sm font-semibold"
            onClick={handleAddServices}
            data-testid="button-add-selected-services"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add {selectedServices.length} {selectedServices.length === 1 ? 'Service' : 'Services'}
          </Button>
        </div>
      )}
    </div>
  );
}

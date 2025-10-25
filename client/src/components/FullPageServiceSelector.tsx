import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Scissors, Palette, Sparkles, Users as UsersIcon, Star, Check, Search, UserCircle2, UserX, Plus } from "lucide-react";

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

interface FullPageServiceSelectorProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  onAddServices: (services: Service[], staffId?: string, staffName?: string) => void;
  staffMembers: StaffMember[];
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

export const CATEGORIES = [
  { id: "all", name: "ALL", icon: Sparkles },
  { id: "popular", name: "POPULAR", icon: Star },
  { id: "Hair", name: "HAIR", icon: Scissors },
  { id: "Nails", name: "NAILS", icon: Palette },
  { id: "Spa", name: "SPA", icon: UsersIcon },
];

// Color palette for services
const getServiceColor = (index: number) => {
  const colors = [
    "bg-cyan-100 border-cyan-200 text-cyan-900 dark:bg-cyan-900/20 dark:border-cyan-800 dark:text-cyan-100",
    "bg-lime-100 border-lime-200 text-lime-900 dark:bg-lime-900/20 dark:border-lime-800 dark:text-lime-100",
    "bg-orange-200 border-orange-300 text-orange-900 dark:bg-orange-900/30 dark:border-orange-700 dark:text-orange-100",
  ];
  return colors[index % colors.length];
};

interface CategoryListProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export function CategoryList({ selectedCategory, onSelectCategory }: CategoryListProps) {
  return (
    <div className="flex flex-col gap-3 h-full">
      {CATEGORIES.map((category) => {
        const Icon = category.icon;
        const isActive = selectedCategory === category.id;
        return (
          <Card
            key={category.id}
            className={`p-4 cursor-pointer transition-all ${
              isActive
                ? "ring-2 ring-primary bg-primary/5"
                : "hover-elevate active-elevate-2"
            }`}
            onClick={() => onSelectCategory(category.id)}
            data-testid={`button-category-${category.id}`}
          >
            <div className="flex flex-col items-center justify-center gap-2 min-h-[80px]">
              <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                isActive ? "bg-primary text-primary-foreground" : "bg-muted"
              }`}>
                <Icon className="h-6 w-6" />
              </div>
              <span className={`text-xs font-bold text-center leading-tight ${
                isActive ? "text-foreground" : "text-muted-foreground"
              }`}>
                {category.name}
              </span>
            </div>
          </Card>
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
}: FullPageServiceSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<string | null>(null);

  const filteredServices = SERVICES.filter((service) => {
    const matchesSearch =
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.category.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesCategory = false;
    if (selectedCategory === "all") {
      matchesCategory = true;
    } else if (selectedCategory === "popular") {
      matchesCategory = POPULAR_SERVICES.some((ps) => ps.id === service.id);
    } else {
      matchesCategory = service.category === selectedCategory;
    }

    return matchesSearch && matchesCategory;
  });

  const toggleService = (service: Service) => {
    const isSelected = selectedServices.some((s) => s.id === service.id);
    if (isSelected) {
      setSelectedServices(selectedServices.filter((s) => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const handleAddServices = () => {
    if (selectedServices.length > 0) {
      const staff = selectedStaff ? staffMembers.find((s) => s.id === selectedStaff) : undefined;
      onAddServices(selectedServices, staff?.id, staff?.name);
      setSelectedServices([]);
      setSelectedStaff(null);
    }
  };

  const selectedStaffMember = selectedStaff
    ? staffMembers.find((s) => s.id === selectedStaff)
    : null;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Search Bar */}
      <div className="mb-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search services..."
            className="pl-8 h-9 text-sm border-[0.5px]"
            data-testid="input-search-service-full"
          />
        </div>
      </div>

      {/* Services Grid */}
      <div className="flex-1 overflow-y-auto mb-4">
        {filteredServices.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">No services found</p>
          </Card>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 pb-4">
            {filteredServices.map((service, index) => {
              const isSelected = selectedServices.some((s) => s.id === service.id);
              const colorClass = getServiceColor(index);
              return (
                <Card
                  key={service.id}
                  className={`p-3 cursor-pointer transition-all border relative ${colorClass} ${
                    isSelected ? "ring-2 ring-primary shadow-md" : "hover-elevate active-elevate-2"
                  }`}
                  onClick={() => toggleService(service)}
                  data-testid={`card-service-full-${service.id}`}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                  )}
                  <div className="flex flex-col items-center justify-between min-h-[80px]">
                    <h4 className="font-semibold text-xs text-center leading-tight mb-2 pr-6">
                      {service.name}
                    </h4>
                    <div className="mt-auto pt-2 border-t border-current/20 w-full">
                      <p className="font-bold text-base text-center">
                        ${service.price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Staff Selection & Add Button - Shows when services selected */}
      {selectedServices.length > 0 && (
        <div className="pt-3 border-t bg-background space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant="default" className="h-7 px-3 text-sm font-semibold">
                {selectedServices.length} Selected
              </Badge>
              <div className="text-lg font-bold">
                ${selectedServices.reduce((sum, s) => sum + s.price, 0).toFixed(2)}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedServices([])}
              className="h-8"
              data-testid="button-clear-selection-full"
            >
              Clear
            </Button>
          </div>

          {/* Staff Selector */}
          {staffMembers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <UserCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Assign To Staff
                </h4>
              </div>
              <div className="flex gap-2 flex-wrap">
                {/* Unassigned Option */}
                <Card
                  className={`p-2.5 hover-elevate active-elevate-2 cursor-pointer transition-all flex items-center gap-2 ${
                    selectedStaff === null ? "ring-2 ring-primary shadow-md" : ""
                  }`}
                  onClick={() => setSelectedStaff(null)}
                  data-testid="card-staff-unassigned"
                >
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center border-2 ${
                      selectedStaff === null
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted border-border"
                    }`}
                  >
                    <UserX className="h-4 w-4" />
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      selectedStaff === null ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    Unassigned
                  </span>
                  {selectedStaff === null && (
                    <Check className="h-3.5 w-3.5 text-primary flex-shrink-0 ml-1" />
                  )}
                </Card>

                {/* Staff Members */}
                {staffMembers.map((staff) => (
                  <Card
                    key={staff.id}
                    className={`p-2.5 hover-elevate active-elevate-2 cursor-pointer transition-all flex items-center gap-2 ${
                      selectedStaff === staff.id ? "ring-2 ring-primary shadow-md" : ""
                    }`}
                    onClick={() => setSelectedStaff(staff.id)}
                    data-testid={`card-staff-${staff.id}`}
                  >
                    <Avatar className="h-8 w-8 border-2 border-border">
                      <AvatarFallback
                        className={
                          selectedStaff === staff.id
                            ? "bg-primary text-primary-foreground font-semibold text-xs"
                            : "bg-muted font-medium text-xs"
                        }
                      >
                        {getInitials(staff.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className={`text-xs font-medium ${
                        selectedStaff === staff.id ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {staff.name}
                    </span>
                    {selectedStaff === staff.id && (
                      <Check className="h-3.5 w-3.5 text-primary flex-shrink-0 ml-1" />
                    )}
                  </Card>
                ))}
              </div>
            </div>
          )}

          <Button
            className="w-full h-11 text-base font-semibold"
            onClick={handleAddServices}
            data-testid="button-add-services-full"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add {selectedServices.length} {selectedServices.length === 1 ? "Service" : "Services"}
            {selectedStaffMember && (
              <span className="ml-2 text-xs opacity-90">
                → {selectedStaffMember.name}
              </span>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

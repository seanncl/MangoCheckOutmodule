import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Scissors, Palette, Sparkles, Users as UsersIcon, Star, Check, UserCircle2, UserX } from "lucide-react";
import { Service } from "./ServiceGrid";
import { StaffMember } from "./ServiceList";

interface FullPageServiceSelectorProps {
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

const CATEGORIES = [
  { id: "all", name: "All", icon: Sparkles },
  { id: "popular", name: "Popular", icon: Star },
  { id: "Hair", name: "Hair", icon: Scissors },
  { id: "Nails", name: "Nails", icon: Palette },
  { id: "Spa", name: "Spa", icon: UsersIcon },
];

export default function FullPageServiceSelector({
  onAddServices,
  staffMembers,
}: FullPageServiceSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStaff, setSelectedStaff] = useState<string | null>(null);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);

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
      {/* Staff Selector Bar */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <UserCircle2 className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-medium text-muted-foreground">Assign To</h3>
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Unassigned Option */}
          <Card
            className={`p-3 hover-elevate active-elevate-2 cursor-pointer transition-all flex items-center gap-3 min-w-[140px] ${
              selectedStaff === null ? "ring-2 ring-primary shadow-md" : ""
            }`}
            onClick={() => setSelectedStaff(null)}
            data-testid="card-staff-unassigned"
          >
            <div
              className={`h-10 w-10 rounded-full flex items-center justify-center border-2 ${
                selectedStaff === null
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted border-border"
              }`}
            >
              <UserX className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p
                className={`text-sm font-medium ${
                  selectedStaff === null ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                Unassigned
              </p>
            </div>
            {selectedStaff === null && (
              <Check className="h-4 w-4 text-primary flex-shrink-0" />
            )}
          </Card>

          {/* Staff Members */}
          {staffMembers.map((staff) => (
            <Card
              key={staff.id}
              className={`p-3 hover-elevate active-elevate-2 cursor-pointer transition-all flex items-center gap-3 min-w-[140px] ${
                selectedStaff === staff.id ? "ring-2 ring-primary shadow-md" : ""
              }`}
              onClick={() => setSelectedStaff(staff.id)}
              data-testid={`card-staff-${staff.id}`}
            >
              <Avatar className="h-10 w-10 border-2 border-border">
                <AvatarFallback
                  className={
                    selectedStaff === staff.id
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "bg-muted font-medium"
                  }
                >
                  {getInitials(staff.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    selectedStaff === staff.id ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {staff.name}
                </p>
              </div>
              {selectedStaff === staff.id && (
                <Check className="h-4 w-4 text-primary flex-shrink-0" />
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Search */}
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

      {/* Categories */}
      <div className="mb-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const isActive = selectedCategory === category.id;
            return (
              <Button
                key={category.id}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className={`h-9 px-4 gap-2 whitespace-nowrap ${
                  !isActive ? "hover-elevate" : ""
                }`}
                data-testid={`button-category-${category.id}`}
              >
                <Icon className="h-4 w-4" />
                <span>{category.name}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Services Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredServices.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">No services found</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pb-4">
            {filteredServices.map((service) => {
              const isSelected = selectedServices.some((s) => s.id === service.id);
              return (
                <Card
                  key={service.id}
                  className={`p-4 hover-elevate active-elevate-2 cursor-pointer relative transition-all ${
                    isSelected ? "ring-2 ring-primary shadow-sm" : ""
                  }`}
                  onClick={() => toggleService(service)}
                  data-testid={`card-service-full-${service.id}`}
                >
                  {isSelected && (
                    <div className="absolute top-3 right-3 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                  )}
                  <div className="pr-7">
                    <h4 className="font-semibold text-sm mb-1 line-clamp-2">
                      {service.name}
                    </h4>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">
                        {service.duration} min
                      </span>
                      <span className="font-bold text-sm">${service.price}</span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Selection Summary */}
      {selectedServices.length > 0 && (
        <div className="mt-4 pt-4 border-t bg-background">
          <div className="flex items-center justify-between mb-3">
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

          {selectedStaffMember && (
            <div className="flex items-center gap-2 mb-3 p-2 rounded-md bg-muted/50">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                  {getInitials(selectedStaffMember.name)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">
                Adding to <span className="font-medium text-foreground">{selectedStaffMember.name}</span>
              </span>
            </div>
          )}

          {selectedStaff === null && (
            <div className="flex items-center gap-2 mb-3 p-2 rounded-md bg-muted/50">
              <UserX className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Services will be <span className="font-medium text-foreground">unassigned</span>
              </span>
            </div>
          )}

          <Button
            className="w-full h-11 text-base font-semibold"
            onClick={handleAddServices}
            data-testid="button-add-services-full"
          >
            Add {selectedServices.length} {selectedServices.length === 1 ? "Service" : "Services"}
          </Button>
        </div>
      )}
    </div>
  );
}

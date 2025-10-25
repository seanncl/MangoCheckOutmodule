import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Scissors, Palette, Sparkles, Users as UsersIcon, Star, Check } from "lucide-react";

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
  { id: "all", name: "All", icon: Sparkles },
  { id: "popular", name: "Popular", icon: Star },
  { id: "Hair", name: "Hair", icon: Scissors },
  { id: "Nails", name: "Nails", icon: Palette },
  { id: "Spa", name: "Spa", icon: UsersIcon },
];

interface CategoryListProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export function CategoryList({ selectedCategory, onSelectCategory }: CategoryListProps) {
  return (
    <div className="flex flex-col gap-2 h-full">
      {CATEGORIES.map((category) => {
        const Icon = category.icon;
        const isActive = selectedCategory === category.id;
        return (
          <Button
            key={category.id}
            variant={isActive ? "default" : "outline"}
            className={`w-full h-14 flex-col gap-1 ${!isActive ? "hover-elevate" : ""}`}
            onClick={() => onSelectCategory(category.id)}
            data-testid={`button-category-${category.id}`}
          >
            <Icon className="h-5 w-5" />
            <span className="text-xs font-medium">{category.name}</span>
          </Button>
        );
      })}
    </div>
  );
}

interface ServiceGridFullProps {
  selectedCategory: string;
  onAddService: (service: Service) => void;
}

export function ServiceGridFull({ selectedCategory, onAddService }: ServiceGridFullProps) {
  const filteredServices = SERVICES.filter((service) => {
    if (selectedCategory === "all") {
      return true;
    } else if (selectedCategory === "popular") {
      return POPULAR_SERVICES.some((ps) => ps.id === service.id);
    } else {
      return service.category === selectedCategory;
    }
  });

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto">
        {filteredServices.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">No services found</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 pb-4">
            {filteredServices.map((service) => {
              return (
                <Card
                  key={service.id}
                  className="p-4 hover-elevate active-elevate-2 cursor-pointer transition-all"
                  onClick={() => onAddService(service)}
                  data-testid={`card-service-full-${service.id}`}
                >
                  <div>
                    <h4 className="font-semibold text-sm mb-2 line-clamp-2">
                      {service.name}
                    </h4>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {service.duration} min
                      </span>
                      <span className="font-bold text-base">${service.price}</span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

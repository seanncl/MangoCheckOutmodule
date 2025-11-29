import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Search, 
  Scissors, 
  Sparkles, 
  Star, 
  Check, 
  Plus, 
  Clock,
  X,
  ChevronRight
} from "lucide-react";
import { FaHandSparkles, FaSpa } from "react-icons/fa";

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

const POPULAR_SERVICES = ["1", "2", "6", "7", "10", "11"];

const CATEGORIES = [
  { id: "all", name: "All", icon: Sparkles, color: "from-violet-500 to-purple-600" },
  { id: "popular", name: "Popular", icon: Star, color: "from-amber-400 to-orange-500" },
  { id: "Hair", name: "Hair", icon: Scissors, color: "from-pink-500 to-rose-600" },
  { id: "Nails", name: "Nails", icon: FaHandSparkles, color: "from-fuchsia-500 to-pink-600" },
  { id: "Spa", name: "Spa", icon: FaSpa, color: "from-teal-400 to-cyan-600" },
];

export default function ServiceGrid({ onAddServices, staffMembers = [] }: ServiceGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const filteredServices = SERVICES.filter((service) => {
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
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);

  const getCategoryStyle = (categoryId: string) => {
    const cat = CATEGORIES.find(c => c.id === categoryId);
    return cat?.color || "from-gray-400 to-gray-500";
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Premium Search Bar */}
      <div className="flex-shrink-0 mb-4">
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10 rounded-xl blur-sm opacity-0 group-focus-within:opacity-100 transition-opacity" />
          <div className="relative bg-card border border-border/50 rounded-xl overflow-hidden shadow-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              className="pl-11 pr-4 h-12 text-base border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              data-testid="input-search-service"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Category Pills - Horizontally Scrollable */}
      <div className="flex-shrink-0 mb-4 -mx-4 px-4">
        <ScrollArea className="w-full" type="scroll">
          <div className="flex gap-2 pb-2">
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              const isActive = selectedCategory === category.id;
              return (
                <motion.button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`
                    relative flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium
                    whitespace-nowrap transition-all duration-200
                    ${isActive 
                      ? 'text-white shadow-lg' 
                      : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                    }
                  `}
                  whileTap={{ scale: 0.95 }}
                  data-testid={`tab-category-${category.id}`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="categoryPill"
                      className={`absolute inset-0 bg-gradient-to-r ${category.color} rounded-full`}
                      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                  <span className="relative flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {category.name}
                  </span>
                </motion.button>
              );
            })}
          </div>
          <ScrollBar orientation="horizontal" className="h-1" />
        </ScrollArea>
      </div>

      {/* Services Grid */}
      <div className="flex-1 overflow-y-auto min-h-0 -mx-4 px-4" ref={scrollRef}>
        {filteredServices.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center mb-4">
              <Search className="h-10 w-10 text-muted-foreground/50" />
            </div>
            <h3 className="font-semibold text-lg mb-1">No Services Found</h3>
            <p className="text-sm text-muted-foreground text-center max-w-[200px]">
              {searchQuery ? `No results for "${searchQuery}"` : "Try selecting a different category"}
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-4">
            <AnimatePresence mode="popLayout">
              {filteredServices.map((service, index) => {
                const isSelected = selectedServices.some(s => s.id === service.id);
                const isPopular = POPULAR_SERVICES.includes(service.id);
                
                return (
                  <motion.div
                    key={service.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    <Card
                      className={`
                        relative overflow-hidden cursor-pointer transition-all duration-200
                        ${isSelected 
                          ? 'ring-2 ring-primary shadow-lg shadow-primary/20' 
                          : 'hover-elevate active-elevate-2'
                        }
                      `}
                      onClick={() => toggleService(service)}
                      data-testid={`card-service-${service.id}`}
                    >
                      {/* Selection Indicator */}
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="absolute top-2 right-2 z-10"
                          >
                            <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center shadow-md">
                              <Check className="h-3.5 w-3.5 text-primary-foreground" />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Popular Badge */}
                      {isPopular && !isSelected && (
                        <div className="absolute top-2 right-2">
                          <div className="h-5 w-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                            <Star className="h-2.5 w-2.5 text-white fill-white" />
                          </div>
                        </div>
                      )}

                      {/* Category Accent Bar */}
                      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${getCategoryStyle(service.category)}`} />

                      <div className="p-4 pt-4">
                        <h4 className="font-semibold text-sm leading-tight mb-2 pr-6 line-clamp-2">
                          {service.name}
                        </h4>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span className="text-xs">{service.duration}m</span>
                          </div>
                          <span className="font-bold text-base">${service.price}</span>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Floating Action Bar */}
      <AnimatePresence>
        {selectedServices.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.2 }}
            className="flex-shrink-0 fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-lg border-t shadow-2xl p-4 z-50 lg:relative lg:bottom-auto lg:mt-3 lg:shadow-none lg:border-t-0 lg:p-0 lg:bg-transparent lg:backdrop-blur-none"
          >
            {/* Selection Summary */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-1">
                  {selectedServices.slice(0, 3).map((service, i) => (
                    <div
                      key={service.id}
                      className={`h-8 w-8 rounded-full bg-gradient-to-br ${getCategoryStyle(service.category)} flex items-center justify-center text-white text-xs font-bold ring-2 ring-background`}
                      style={{ zIndex: 3 - i }}
                    >
                      {service.name.charAt(0)}
                    </div>
                  ))}
                  {selectedServices.length > 3 && (
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium ring-2 ring-background">
                      +{selectedServices.length - 3}
                    </div>
                  )}
                </div>
                <div>
                  <div className="font-bold text-lg">${totalPrice.toFixed(2)}</div>
                  <div className="text-xs text-muted-foreground">{totalDuration} min total</div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedServices([]);
                }}
                className="text-muted-foreground"
                data-testid="button-clear-selection"
              >
                Clear
              </Button>
            </div>

            {/* Staff Assignment */}
            {staffMembers.length > 0 && (
              <Select value={selectedStaffId} onValueChange={setSelectedStaffId}>
                <SelectTrigger className="h-12 text-sm mb-3 bg-card" data-testid="select-staff-assignment">
                  <SelectValue placeholder="Assign to staff member (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {staffMembers.map((staff) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs bg-primary/10 text-primary">
                            {staff.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        {staff.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Add Button */}
            <Button
              className="w-full h-14 text-base font-semibold bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg shadow-primary/30"
              onClick={handleAddServices}
              data-testid="button-add-selected-services"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add {selectedServices.length} {selectedServices.length === 1 ? 'Service' : 'Services'}
              <ChevronRight className="h-5 w-5 ml-2" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Package, Search, Tag, Clock, Check, Sparkles } from "lucide-react";

interface StaffMember {
  id: string;
  name: string;
  color?: string;
  available?: boolean;
}

interface ServicePackage {
  id: string;
  name: string;
  description: string;
  services: {
    serviceId: string;
    serviceName: string;
    originalPrice: number;
  }[];
  packagePrice: number;
  validDays: number;
  category: string;
}

interface ServicePackagesProps {
  onSelectPackage: (packageData: ServicePackage, staffId: string) => void;
  staffMembers: StaffMember[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MOCK_PACKAGES: ServicePackage[] = [
  {
    id: "pkg-1",
    name: "Luxury Spa Day",
    description: "Full relaxation package with massage, facial, and mani-pedi",
    services: [
      { serviceId: "svc-1", serviceName: "Deep Tissue Massage (60 min)", originalPrice: 120 },
      { serviceId: "svc-2", serviceName: "Hydrating Facial", originalPrice: 95 },
      { serviceId: "svc-3", serviceName: "Classic Manicure", originalPrice: 35 },
      { serviceId: "svc-4", serviceName: "Classic Pedicure", originalPrice: 45 },
    ],
    packagePrice: 249,
    validDays: 90,
    category: "Spa",
  },
  {
    id: "pkg-2",
    name: "Bridal Beauty",
    description: "Complete bridal preparation package",
    services: [
      { serviceId: "svc-5", serviceName: "Hair Styling & Updo", originalPrice: 150 },
      { serviceId: "svc-6", serviceName: "Full Makeup Application", originalPrice: 120 },
      { serviceId: "svc-7", serviceName: "Gel Manicure", originalPrice: 55 },
      { serviceId: "svc-8", serviceName: "Gel Pedicure", originalPrice: 65 },
    ],
    packagePrice: 325,
    validDays: 30,
    category: "Special Occasion",
  },
  {
    id: "pkg-3",
    name: "Monthly Maintenance",
    description: "Keep your look fresh with monthly essentials",
    services: [
      { serviceId: "svc-9", serviceName: "Haircut & Style", originalPrice: 65 },
      { serviceId: "svc-10", serviceName: "Eyebrow Shaping", originalPrice: 25 },
      { serviceId: "svc-11", serviceName: "Express Facial", originalPrice: 60 },
    ],
    packagePrice: 125,
    validDays: 45,
    category: "Hair & Beauty",
  },
  {
    id: "pkg-4",
    name: "Men's Grooming",
    description: "Complete men's grooming experience",
    services: [
      { serviceId: "svc-12", serviceName: "Men's Haircut", originalPrice: 45 },
      { serviceId: "svc-13", serviceName: "Beard Trim & Shape", originalPrice: 25 },
      { serviceId: "svc-14", serviceName: "Hot Towel Treatment", originalPrice: 20 },
    ],
    packagePrice: 75,
    validDays: 30,
    category: "Men's",
  },
  {
    id: "pkg-5",
    name: "Color & Care",
    description: "Full hair color service with treatment",
    services: [
      { serviceId: "svc-15", serviceName: "Full Color", originalPrice: 120 },
      { serviceId: "svc-16", serviceName: "Deep Conditioning Treatment", originalPrice: 45 },
      { serviceId: "svc-17", serviceName: "Blow Dry & Style", originalPrice: 40 },
    ],
    packagePrice: 175,
    validDays: 60,
    category: "Hair & Beauty",
  },
];

export default function ServicePackages({
  onSelectPackage,
  staffMembers,
  open,
  onOpenChange,
}: ServicePackagesProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  const filteredPackages = MOCK_PACKAGES.filter(
    (pkg) =>
      pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(MOCK_PACKAGES.map((pkg) => pkg.category)));

  const calculateSavings = (pkg: ServicePackage) => {
    const originalTotal = pkg.services.reduce((sum, s) => sum + s.originalPrice, 0);
    return originalTotal - pkg.packagePrice;
  };

  const calculateSavingsPercent = (pkg: ServicePackage) => {
    const originalTotal = pkg.services.reduce((sum, s) => sum + s.originalPrice, 0);
    return Math.round(((originalTotal - pkg.packagePrice) / originalTotal) * 100);
  };

  const handleSelectPackage = () => {
    if (selectedPackage && selectedStaffId) {
      onSelectPackage(selectedPackage, selectedStaffId);
      setSelectedPackage(null);
      setSelectedStaffId(null);
      onOpenChange(false);
    }
  };

  const handlePackageClick = (pkg: ServicePackage) => {
    setSelectedPackage(pkg);
    if (staffMembers.length === 1) {
      setSelectedStaffId(staffMembers[0].id);
    } else {
      setSelectedStaffId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Service Packages
          </DialogTitle>
          <DialogDescription>
            Select a package to add bundled services at a discounted price
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search packages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-packages"
            />
          </div>
        </div>

        <ScrollArea className="flex-1 px-6">
          {!selectedPackage ? (
            <div className="py-4 space-y-6">
              {categories.map((category) => {
                const categoryPackages = filteredPackages.filter(
                  (pkg) => pkg.category === category
                );
                if (categoryPackages.length === 0) return null;

                return (
                  <div key={category}>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3">
                      {category}
                    </h3>
                    <div className="grid gap-3">
                      {categoryPackages.map((pkg) => (
                        <Card
                          key={pkg.id}
                          className="cursor-pointer hover-elevate transition-all"
                          onClick={() => handlePackageClick(pkg)}
                          data-testid={`card-package-${pkg.id}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium truncate">{pkg.name}</h4>
                                  <Badge
                                    variant="secondary"
                                    className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                  >
                                    Save {calculateSavingsPercent(pkg)}%
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                                  {pkg.description}
                                </p>
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Tag className="h-3 w-3" />
                                    {pkg.services.length} services
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    Valid {pkg.validDays} days
                                  </span>
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <div className="text-xs text-muted-foreground line-through">
                                  $
                                  {pkg.services
                                    .reduce((sum, s) => sum + s.originalPrice, 0)
                                    .toFixed(2)}
                                </div>
                                <div className="text-lg font-bold">
                                  ${pkg.packagePrice.toFixed(2)}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}

              {filteredPackages.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No packages found</p>
                  <p className="text-sm">Try a different search term</p>
                </div>
              )}
            </div>
          ) : (
            <div className="py-4 space-y-4">
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{selectedPackage.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedPackage.description}
                      </p>
                    </div>
                    <Badge className="bg-emerald-500 text-white">
                      Save ${calculateSavings(selectedPackage).toFixed(2)}
                    </Badge>
                  </div>

                  <div className="space-y-2 mb-4">
                    <h4 className="text-sm font-medium flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      Included Services
                    </h4>
                    {selectedPackage.services.map((service, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between text-sm py-1.5 px-3 rounded bg-background"
                      >
                        <span className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          {service.serviceName}
                        </span>
                        <span className="text-muted-foreground">
                          ${service.originalPrice.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <div>
                      <span className="text-sm text-muted-foreground">Package Price</span>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold">
                          ${selectedPackage.packagePrice.toFixed(2)}
                        </span>
                        <span className="text-sm text-muted-foreground line-through">
                          $
                          {selectedPackage.services
                            .reduce((sum, s) => sum + s.originalPrice, 0)
                            .toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <Clock className="h-3.5 w-3.5 inline mr-1" />
                      Valid for {selectedPackage.validDays} days
                    </div>
                  </div>
                </CardContent>
              </Card>

              {staffMembers.length > 1 && (
                <div>
                  <h4 className="text-sm font-medium mb-2">Assign to Staff</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {staffMembers.map((staff) => (
                      <Button
                        key={staff.id}
                        variant={selectedStaffId === staff.id ? "default" : "outline"}
                        className="justify-start h-12"
                        onClick={() => setSelectedStaffId(staff.id)}
                        data-testid={`button-assign-staff-${staff.id}`}
                      >
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium mr-2"
                          style={{ backgroundColor: staff.color }}
                        >
                          {staff.name.charAt(0)}
                        </div>
                        <span className="truncate">{staff.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="px-6 py-4 border-t flex gap-2">
          {selectedPackage ? (
            <>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setSelectedPackage(null);
                  setSelectedStaffId(null);
                }}
                data-testid="button-back-packages"
              >
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={!selectedStaffId}
                onClick={handleSelectPackage}
                data-testid="button-add-package"
              >
                Add Package - ${selectedPackage.packagePrice.toFixed(2)}
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => onOpenChange(false)}
              data-testid="button-close-packages"
            >
              Close
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

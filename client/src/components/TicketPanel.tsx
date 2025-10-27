import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import ClientSelector, { Client } from "./ClientSelector";
import ServiceGrid, { Service } from "./ServiceGrid";
import ServiceList, { TicketService, StaffMember } from "./ServiceList";
import ServiceListGrouped from "./ServiceListGrouped";
import CheckoutSummary from "./CheckoutSummary";
import SimplifiedSummary from "./SimplifiedSummary";
import InteractiveSummary from "./InteractiveSummary";
import PaymentModal from "./PaymentModal";
import QuickActions from "./QuickActions";
import FullPageServiceSelector, { CategoryList } from "./FullPageServiceSelector";
import StaffGridView from "./StaffGridView";
import {
  X,
  Maximize2,
  Minimize2,
  ChevronLeft,
  User,
  Scissors,
  AlertCircle,
  CheckCircle2,
  Plus,
  Search,
} from "lucide-react";

interface TicketPanelProps {
  isOpen: boolean;
  onClose: () => void;
  staffMembers: StaffMember[];
}

type PanelMode = "dock" | "full";

const getDefaultMode = (): PanelMode => {
  if (typeof window === "undefined") return "dock";
  const saved = localStorage.getItem("checkout-default-mode");
  return (saved === "full" || saved === "dock") ? saved : "dock";
};

export default function TicketPanel({
  isOpen,
  onClose,
  staffMembers,
}: TicketPanelProps) {
  const [mode, setMode] = useState<PanelMode>(getDefaultMode());
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [services, setServices] = useState<TicketService[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [hasDiscount, setHasDiscount] = useState(false);
  const [preSelectedStaff, setPreSelectedStaff] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [showServicesOnMobile, setShowServicesOnMobile] = useState(false);
  const [showStaffOnMobile, setShowStaffOnMobile] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [fullPageTab, setFullPageTab] = useState<"services" | "staff">("services");
  const [reassigningServiceIds, setReassigningServiceIds] = useState<string[]>([]);
  
  // Track active staff for visual indication and service assignment
  const [activeStaffId, setActiveStaffId] = useState<string | null>(null);
  
  // Track staff assignments independently from services
  const [assignedStaffIds, setAssignedStaffIds] = useState<Set<string>>(new Set());
  
  // Auto-hide header
  const [headerVisible, setHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const scrollContainerRef = useState<HTMLDivElement | null>(null)[0];

  const handleCreateClient = (newClient: Partial<Client>) => {
    const client: Client = {
      id: Math.random().toString(),
      firstName: newClient.firstName || "",
      lastName: newClient.lastName || "",
      phone: newClient.phone || "",
      email: newClient.email,
    };
    setSelectedClient(client);
  };

  const handleAddServices = (selectedServices: Service[], staffId?: string, staffName?: string) => {
    const targetStaffId = staffId || preSelectedStaff?.id || activeStaffId || undefined;
    const targetStaffName = staffName || preSelectedStaff?.name || (targetStaffId && staffMembers.find(s => s.id === targetStaffId)?.name) || undefined;
    
    const newTicketServices: TicketService[] = selectedServices.map(service => ({
      id: Math.random().toString(),
      serviceId: service.id,
      serviceName: service.name,
      price: service.price,
      duration: service.duration,
      status: "not_started" as const,
      staffId: targetStaffId,
      staffName: targetStaffName,
    }));
    setServices([...services, ...newTicketServices]);
    
    // If we assigned to a staff, make sure they're in the assigned list
    if (targetStaffId) {
      setAssignedStaffIds(prev => new Set(prev).add(targetStaffId));
    }
    
    setPreSelectedStaff(null);
    setShowServicesOnMobile(false);
    console.log(`Added ${selectedServices.length} service(s)`, { staffId: targetStaffId, staffName: targetStaffName });
  };

  const handleAddStaff = (staffId: string, staffName: string) => {
    // Add staff to the assigned set
    setAssignedStaffIds(prev => new Set(prev).add(staffId));
    // Set as active staff
    setActiveStaffId(staffId);
    console.log("Staff added to ticket:", { staffId, staffName });
  };

  const handleAddServiceToStaff = (staffId: string, staffName: string) => {
    // If reassigning existing service(s)
    if (reassigningServiceIds.length > 0) {
      // Only reassign if we have valid staff ID (prevent accidental unassignment)
      if (staffId && staffName) {
        // Update all services being reassigned
        reassigningServiceIds.forEach(serviceId => {
          handleUpdateService(serviceId, {
            staffId,
            staffName,
          });
        });
        // Add this staff to assigned staff list
        setAssignedStaffIds(prev => new Set(prev).add(staffId));
        // Set as active staff so they get the gradient banner and future services
        setActiveStaffId(staffId);
      }
      setReassigningServiceIds([]);
      setFullPageTab("services");
    } else {
      // Adding new service to staff
      // If staffId/staffName are empty, user clicked from unassigned group
      if (staffId && staffName) {
        setPreSelectedStaff({ id: staffId, name: staffName });
        setActiveStaffId(staffId);
        // Ensure staff is in assigned list
        setAssignedStaffIds(prev => new Set(prev).add(staffId));
      } else {
        setPreSelectedStaff(null);
      }
      // For full-page mode, switch to services tab
      setFullPageTab("services");
    }
  };

  const handleReassignStaff = (serviceIdOrIds: string | string[]) => {
    const ids = Array.isArray(serviceIdOrIds) ? serviceIdOrIds : [serviceIdOrIds];
    setReassigningServiceIds(ids);
    setFullPageTab("staff");
  };

  const handleUpdateService = (
    serviceId: string,
    updates: Partial<TicketService>
  ) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...updates } : s))
    );
  };

  const handleRemoveService = (serviceId: string) => {
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
  };

  const handleRemoveStaff = (staffId: string) => {
    // Remove staff from assigned list
    setAssignedStaffIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(staffId);
      return newSet;
    });
    // Remove all services for this staff
    setServices((prev) => prev.filter((s) => s.staffId !== staffId));
    // Clear active staff if it's the one being removed
    if (activeStaffId === staffId) {
      setActiveStaffId(null);
    }
  };

  const subtotal = services.reduce((sum, s) => sum + s.price, 0);
  const discountedSubtotal = subtotal - discount;
  const tax = discountedSubtotal * 0.085;
  const total = discountedSubtotal + tax;

  const handleApplyDiscount = (data: {
    type: "percentage" | "fixed";
    amount: number;
    reason: string;
  }) => {
    const discountValue =
      data.type === "percentage" ? (subtotal * data.amount) / 100 : data.amount;
    setDiscount(discountValue);
    setHasDiscount(true);
  };

  const handleRemoveDiscount = () => {
    setDiscount(0);
    setHasDiscount(false);
  };

  const handleCompletePayment = (payment: any) => {
    console.log("Payment completed:", { selectedClient, services, payment });
    setShowPaymentModal(false);
    alert("Checkout completed!");
    onClose();
  };

  const handleReset = () => {
    setSelectedClient(null);
    setServices([]);
    setDiscount(0);
    setShowServicesOnMobile(false);
    setPreSelectedStaff(null);
    setHasDiscount(false);
    setActiveStaffId(null);
    setAssignedStaffIds(new Set());
  };

  const handleBulkUpdate = (updates: Partial<TicketService>) => {
    setServices((prev) =>
      prev.map((service) => ({
        ...service,
        ...updates,
        startTime: updates.status === "in_progress" ? new Date() : service.startTime,
      }))
    );
  };

  const handleAssignAllToStaff = (staffId: string) => {
    const staff = staffMembers.find((s) => s.id === staffId);
    if (!staff) return;

    setServices((prev) =>
      prev.map((service) => ({
        ...service,
        staffId: staff.id,
        staffName: staff.name,
      }))
    );
  };

  const getClientStatus = () => {
    if (selectedClient) {
      return {
        complete: true,
        label: `${selectedClient.firstName} ${selectedClient.lastName}`,
      };
    }
    return { complete: false, label: "Select client" };
  };

  const getServicesStatus = () => {
    if (services.length === 0) {
      return { complete: false, label: "Add services" };
    }
    const unassigned = services.filter((s) => !s.staffId).length;
    if (unassigned > 0) {
      return {
        complete: false,
        label: `${unassigned} service${unassigned > 1 ? "s" : ""} need staff`,
      };
    }
    return { complete: true, label: `${services.length} service${services.length > 1 ? "s" : ""}` };
  };

  const canCheckout = services.length > 0 && total > 0;
  const clientStatus = getClientStatus();
  const servicesStatus = getServicesStatus();

  useEffect(() => {
    localStorage.setItem("checkout-default-mode", mode);
  }, [mode]);

  // Auto-activate staff logic: First staff or only staff is always active
  useEffect(() => {
    const staffArray = Array.from(assignedStaffIds);
    
    // If there's exactly one staff, make them active
    if (staffArray.length === 1) {
      setActiveStaffId(staffArray[0]);
    }
    // If active staff was removed and there are still staff, activate the first one
    else if (staffArray.length > 1 && !activeStaffId) {
      setActiveStaffId(staffArray[0]);
    }
    // If all staff removed, clear active
    else if (staffArray.length === 0) {
      setActiveStaffId(null);
    }
  }, [assignedStaffIds]);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLDivElement;
      const currentScrollY = target.scrollTop;
      
      // Show header at top or when scrolling up
      if (currentScrollY < 10) {
        setHeaderVisible(true);
      } else if (currentScrollY < lastScrollY) {
        // Scrolling up
        setHeaderVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 50) {
        // Scrolling down, hide after 50px
        setHeaderVisible(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    const scrollContainer = document.querySelector('[data-scroll-container]');
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
      return () => scrollContainer.removeEventListener('scroll', handleScroll);
    }
  }, [lastScrollY]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      <div
        className={`fixed right-0 top-0 bottom-0 bg-background border-l shadow-xl z-50 transition-all duration-200 ease-out flex flex-col ${
          mode === "dock" ? "w-full md:w-[900px]" : "w-full"
        }`}
      >
        <div 
          className={`flex items-center justify-between px-2 py-1.5 border-b bg-card transition-transform duration-200 ${
            headerVisible ? 'translate-y-0' : '-translate-y-full'
          }`}
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-panel"
              className="h-9 w-9 hover:bg-destructive/10 hover:text-destructive shrink-0"
            >
              <X className="h-5 w-5" />
            </Button>
            <div className="flex items-baseline gap-2 flex-1 min-w-0">
              <span className="text-sm font-normal text-muted-foreground">New Ticket</span>
              <span className="text-xs text-muted-foreground/60 truncate">
                #{Math.random().toString(36).substr(2, 9).toUpperCase()}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              data-testid="button-clear"
              className="hidden sm:inline-flex h-7 text-xs"
            >
              Clear
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMode(mode === "dock" ? "full" : "dock")}
                  data-testid="button-toggle-mode"
                  className="hidden md:inline-flex h-7 w-7"
                >
                  {mode === "dock" ? (
                    <Maximize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Minimize2 className="h-3.5 w-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">
                  {mode === "dock" ? "Expand to full page" : "Switch to partial view"}
                  <br />
                  <span className="text-muted-foreground">Preference saved automatically</span>
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="flex-1 overflow-hidden" data-scroll-container>
          {mode === "full" && (
            <div className="h-full px-4 lg:px-6">
              <div className={`h-full grid gap-0 lg:gap-0 ${
                fullPageTab === "services"
                  ? "grid-cols-1 lg:grid-cols-[180px_1fr_506px]"
                  : "grid-cols-1 lg:grid-cols-[1fr_506px]"
              }`}>
                {/* Left Section: Tabs + Categories/Services/Staff */}
                <div className={`hidden lg:block ${
                  fullPageTab === "services" ? "lg:col-span-2" : "lg:col-span-1"
                } h-full pr-6`}>
                  <div className="flex flex-col h-full">
                    {/* Tabs - Stretch across categories and services */}
                    <div className="flex gap-1 mb-2 p-1 bg-muted rounded-lg">
                      <Button
                        variant={fullPageTab === "services" ? "default" : "ghost"}
                        size="sm"
                        className="flex-1 h-9"
                        onClick={() => setFullPageTab("services")}
                        data-testid="button-tab-services"
                      >
                        <Scissors className="h-4 w-4 mr-2" />
                        Services
                      </Button>
                      <Button
                        variant={fullPageTab === "staff" ? "default" : "ghost"}
                        size="sm"
                        className="flex-1 h-9"
                        onClick={() => setFullPageTab("staff")}
                        data-testid="button-tab-staff"
                      >
                        <User className="h-4 w-4 mr-2" />
                        Staff
                      </Button>
                    </div>

                    {/* Content Grid */}
                    <div className={`flex-1 min-h-0 grid gap-6 ${
                      fullPageTab === "services" ? "grid-cols-[180px_1fr]" : "grid-cols-1"
                    }`}>
                      {/* Category Column - Only show in Services tab */}
                      {fullPageTab === "services" && (
                        <div className="h-full overflow-hidden">
                          <CategoryList
                            selectedCategory={selectedCategory}
                            onSelectCategory={setSelectedCategory}
                          />
                        </div>
                      )}

                      {/* Services/Staff Content */}
                      <div className="h-full overflow-hidden">
                        {fullPageTab === "services" ? (
                          <FullPageServiceSelector
                            selectedCategory={selectedCategory}
                            onSelectCategory={setSelectedCategory}
                            onAddServices={handleAddServices}
                            staffMembers={staffMembers}
                            activeStaffId={activeStaffId}
                          />
                        ) : (
                          <StaffGridView
                            staffMembers={staffMembers}
                            services={services}
                            onAddServiceToStaff={handleAddServiceToStaff}
                            reassigningServiceIds={reassigningServiceIds}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary Column - Always at the top */}
                <div className="h-full border-l pl-6 overflow-hidden">
                  <InteractiveSummary
                    selectedClient={selectedClient}
                    services={services}
                    staffMembers={staffMembers}
                    subtotal={subtotal}
                    tax={tax}
                    total={total}
                    onCheckout={() => setShowPaymentModal(true)}
                    onSelectClient={setSelectedClient}
                    onCreateClient={handleCreateClient}
                    onUpdateService={handleUpdateService}
                    onRemoveService={handleRemoveService}
                    onRemoveStaff={handleRemoveStaff}
                    onReassignStaff={handleReassignStaff}
                    onAddServiceToStaff={handleAddServiceToStaff}
                    onAddStaff={handleAddStaff}
                    onRequestAddStaff={() => setFullPageTab("staff")}
                    activeStaffId={activeStaffId}
                    onSetActiveStaff={setActiveStaffId}
                    assignedStaffIds={assignedStaffIds}
                    currentTab={fullPageTab}
                  />
                </div>
              </div>
            </div>
          )}

          <div
            className={`${
              mode === "dock"
                ? "grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-4 lg:gap-6 p-4 lg:p-6"
                : ""
            }`}
          >

            {mode === "dock" && (
              <div className="space-y-4 lg:space-y-6 hidden lg:block lg:order-1">
                <section>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <Scissors className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">
                        {preSelectedStaff
                          ? `Add to ${preSelectedStaff.name}`
                          : activeStaffId && staffMembers.find(s => s.id === activeStaffId)
                            ? `Adding to ${staffMembers.find(s => s.id === activeStaffId)?.name}`
                            : "All Services"}
                      </h3>
                      {preSelectedStaff ? (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Auto-assign to {preSelectedStaff.name}
                        </p>
                      ) : activeStaffId && staffMembers.find(s => s.id === activeStaffId) ? (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Services will be added to {staffMembers.find(s => s.id === activeStaffId)?.name}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <ServiceGrid onAddServices={handleAddServices} staffMembers={staffMembers} />
                </section>
              </div>
            )}

            <div className={`${mode === "dock" ? "lg:space-y-6 lg:order-2" : ""}`}>
              {mode === "dock" && (
                <>
                  {/* Client Section */}
                  <section>
                    <ClientSelector
                      selectedClient={selectedClient}
                      onSelectClient={setSelectedClient}
                      onCreateClient={handleCreateClient}
                    />
                  </section>

                  {/* Services Section */}
                  <section className="mt-4">
                    {services.length > 0 && (
                      <div className="flex items-center justify-between mb-3 px-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm">Services</h3>
                          <Badge variant="secondary" className="text-xs h-5">
                            {services.length}
                          </Badge>
                        </div>
                        <QuickActions
                          services={services}
                          staffMembers={staffMembers}
                          onBulkUpdate={handleBulkUpdate}
                          onAssignAllToStaff={handleAssignAllToStaff}
                        />
                      </div>
                    )}

                    {services.length > 0 ? (
                      <div className="space-y-2">
                        <ServiceListGrouped
                          services={services}
                          staffMembers={staffMembers}
                          onUpdateService={handleUpdateService}
                          onRemoveService={handleRemoveService}
                          onRemoveStaff={handleRemoveStaff}
                          onAddServiceToStaff={handleAddServiceToStaff}
                          onAddStaff={handleAddStaff}
                          activeStaffId={activeStaffId}
                          onSetActiveStaff={setActiveStaffId}
                          assignedStaffIds={assignedStaffIds}
                        />
                      </div>
                    ) : null}

                    {/* Add Service/Staff Buttons */}
                    <div className="flex items-center gap-2 mt-3">
                      <Button
                        variant="outline"
                        className="flex-1 h-11 justify-center gap-2"
                        onClick={() => setShowServicesOnMobile(true)}
                        data-testid="button-add-service"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Service</span>
                      </Button>
                      <span className="text-sm text-muted-foreground">or</span>
                      <Button
                        variant="outline"
                        className="flex-1 h-11 justify-center gap-2"
                        onClick={() => setShowStaffOnMobile(true)}
                        data-testid="button-add-staff"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Staff</span>
                      </Button>
                    </div>
                  </section>
                </>
              )}
            </div>

          </div>
        </div>

        {mode === "dock" && (
          <div className="border-t bg-card">
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="font-bold text-2xl" data-testid="text-footer-total">
                  ${total.toFixed(2)}
                </span>
              </div>
              <Button
                className="w-full h-12 text-base font-medium"
                disabled={!canCheckout}
                onClick={() => setShowPaymentModal(true)}
                data-testid="button-checkout-footer"
              >
                {canCheckout
                  ? `Complete - $${total.toFixed(2)}`
                  : "Add services to continue"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <PaymentModal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        total={total}
        onComplete={handleCompletePayment}
        staffMembers={staffMembers.map((s) => ({ id: s.id, name: s.name }))}
      />

      <Dialog open={showServicesOnMobile} onOpenChange={(open) => {
        setShowServicesOnMobile(open);
        if (!open) setPreSelectedStaff(null);
      }}>
        <DialogContent className="max-w-full h-full w-full p-0 gap-0 flex flex-col lg:hidden">
          <DialogHeader className="flex-shrink-0 px-4 py-3 border-b">
            <DialogTitle className="text-lg">
              {preSelectedStaff
                ? `Add to ${preSelectedStaff.name}`
                : activeStaffId && staffMembers.find(s => s.id === activeStaffId)
                  ? `Adding to ${staffMembers.find(s => s.id === activeStaffId)?.name}`
                  : "All Services"}
            </DialogTitle>
            {preSelectedStaff ? (
              <p className="text-sm text-muted-foreground mt-1">
                Services will be auto-assigned to {preSelectedStaff.name}
              </p>
            ) : activeStaffId && staffMembers.find(s => s.id === activeStaffId) ? (
              <p className="text-sm text-muted-foreground mt-1">
                Services will be added to {staffMembers.find(s => s.id === activeStaffId)?.name}
              </p>
            ) : null}
          </DialogHeader>
          <div className="flex-1 overflow-hidden p-4 min-h-0">
            <ServiceGrid onAddServices={handleAddServices} staffMembers={staffMembers} />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showStaffOnMobile} onOpenChange={setShowStaffOnMobile}>
        <DialogContent className="max-w-full h-full w-full p-0 gap-0 flex flex-col lg:hidden">
          <DialogHeader className="flex-shrink-0 px-4 py-3 border-b">
            <DialogTitle className="text-lg">Select Staff Member</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Add a staff member to the ticket
            </p>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-4">
            {staffMembers.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-sm text-muted-foreground">No staff members available</p>
              </Card>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {staffMembers.map((staff) => {
                  const isAssigned = assignedStaffIds.has(staff.id);
                  const serviceCount = services.filter(s => s.staffId === staff.id).length;
                  
                  return (
                    <Card
                      key={staff.id}
                      className={`p-4 hover-elevate active-elevate-2 cursor-pointer transition-all ${
                        isAssigned ? 'border-primary' : ''
                      }`}
                      onClick={() => {
                        handleAddStaff(staff.id, staff.name);
                        setShowStaffOnMobile(false);
                        // Immediately open service selector with this staff pre-selected
                        setPreSelectedStaff({ id: staff.id, name: staff.name });
                        setTimeout(() => setShowServicesOnMobile(true), 150);
                      }}
                      data-testid={`card-staff-select-${staff.id}`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-lg font-semibold text-primary">
                            {staff.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                          </span>
                        </div>
                        <div className="text-center">
                          <h4 className="font-semibold text-sm">{staff.name}</h4>
                          {isAssigned && (
                            <Badge variant="secondary" className="mt-1.5 text-xs">
                              {serviceCount} service{serviceCount !== 1 ? 's' : ''}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

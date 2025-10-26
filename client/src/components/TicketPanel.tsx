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
  const [reassigningServiceId, setReassigningServiceId] = useState<string | null>(null);
  
  // Track active staff for visual indication and service assignment
  const [activeStaffId, setActiveStaffId] = useState<string | null>(null);
  
  // Track staff assignments independently from services
  const [assignedStaffIds, setAssignedStaffIds] = useState<Set<string>>(new Set());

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
    // If reassigning an existing service
    if (reassigningServiceId) {
      // Only reassign if we have valid staff ID (prevent accidental unassignment)
      if (staffId && staffName) {
        handleUpdateService(reassigningServiceId, {
          staffId,
          staffName,
        });
      }
      setReassigningServiceId(null);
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
      // For mobile, show services panel
      setShowServicesOnMobile(true);
    }
  };

  const handleReassignStaff = (serviceId: string) => {
    setReassigningServiceId(serviceId);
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
        <div className="flex items-center justify-between px-3 py-2 border-b bg-card">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-panel"
              className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive shrink-0"
            >
              <X className="h-5 w-5" />
            </Button>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-sm truncate">New Ticket</h2>
              <p className="text-xs text-muted-foreground">
                #{Math.random().toString(36).substr(2, 9).toUpperCase()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              data-testid="button-clear"
              className="hidden sm:inline-flex h-8 text-xs"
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
                  className="hidden md:inline-flex h-8 w-8"
                >
                  {mode === "dock" ? (
                    <Maximize2 className="h-4 w-4" />
                  ) : (
                    <Minimize2 className="h-4 w-4" />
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

        <div className="flex-1 overflow-y-auto">
          {mode === "full" && (
            <div className="h-full px-4 lg:px-6 pb-4 lg:pb-6">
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
                        <div className="h-full">
                          <CategoryList
                            selectedCategory={selectedCategory}
                            onSelectCategory={setSelectedCategory}
                          />
                        </div>
                      )}

                      {/* Services/Staff Content */}
                      <div className="h-full">
                        {fullPageTab === "services" ? (
                          <FullPageServiceSelector
                            selectedCategory={selectedCategory}
                            onSelectCategory={setSelectedCategory}
                            onAddServices={handleAddServices}
                            staffMembers={staffMembers}
                          />
                        ) : (
                          <StaffGridView
                            staffMembers={staffMembers}
                            services={services}
                            onAddServiceToStaff={handleAddServiceToStaff}
                            reassigningServiceId={reassigningServiceId}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary Column - Always at the top */}
                <div className="h-full border-l pl-6">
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
                    activeStaffId={activeStaffId}
                    onSetActiveStaff={setActiveStaffId}
                    assignedStaffIds={assignedStaffIds}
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
                          : "All Services"}
                      </h3>
                      {preSelectedStaff && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Auto-assign to {preSelectedStaff.name}
                        </p>
                      )}
                    </div>
                  </div>
                  <ServiceGrid onAddServices={handleAddServices} staffMembers={staffMembers} />
                </section>
              </div>
            )}

            <div className={`${mode === "dock" ? "space-y-5 lg:space-y-6 lg:order-2" : ""}`}>
              {mode === "dock" && (
                <>
                  {/* Client Section - Enhanced for mobile */}
                  <section className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">1</span>
                      </div>
                      <h3 className="font-semibold text-base">Client</h3>
                    </div>
                    <ClientSelector
                      selectedClient={selectedClient}
                      onSelectClient={setSelectedClient}
                      onCreateClient={handleCreateClient}
                    />
                  </section>

                  <Separator className="my-5" />

                  {/* Services Section - Enhanced for mobile */}
                  <section className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-bold text-primary">2</span>
                        </div>
                        <h3 className="font-semibold text-base">Services</h3>
                        {services.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {services.length}
                          </Badge>
                        )}
                      </div>
                      {services.length > 0 && (
                        <QuickActions
                          services={services}
                          staffMembers={staffMembers}
                          onBulkUpdate={handleBulkUpdate}
                          onAssignAllToStaff={handleAssignAllToStaff}
                        />
                      )}
                    </div>

                    {services.length > 0 ? (
                      <div className="space-y-3">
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
                    ) : (
                      <Card className="p-6 text-center border-dashed">
                        <div className="space-y-2">
                          <div className="h-12 w-12 rounded-full bg-muted mx-auto flex items-center justify-center">
                            <Scissors className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <p className="text-sm text-muted-foreground font-medium">No services added</p>
                          <p className="text-xs text-muted-foreground">Add services or staff to get started</p>
                        </div>
                      </Card>
                    )}

                    {/* Add Service/Staff Buttons - Larger for mobile */}
                    <div className="flex items-center gap-2.5 pt-1">
                      <Button
                        variant="outline"
                        className="flex-1 h-12 justify-center gap-2 text-base font-medium"
                        onClick={() => setShowServicesOnMobile(true)}
                        data-testid="button-add-service"
                      >
                        <Plus className="h-5 w-5" />
                        <span>Add service</span>
                      </Button>
                      <span className="text-muted-foreground font-medium">or</span>
                      <Button
                        variant="outline"
                        className="flex-1 h-12 justify-center gap-2 text-base font-medium"
                        onClick={() => setShowStaffOnMobile(true)}
                        data-testid="button-add-staff"
                      >
                        <User className="h-5 w-5" />
                        <span>Add staff</span>
                      </Button>
                    </div>
                  </section>
                </>
              )}
            </div>

          </div>
        </div>

        {mode === "dock" && (
          <div className="border-t bg-card shadow-lg">
            <div className="p-4 space-y-4">
              {/* Total Amount - Larger and more prominent */}
              <div className="flex items-baseline justify-between">
                <span className="text-base font-medium text-muted-foreground">Total Amount</span>
                <span className="font-bold text-2xl sm:text-3xl" data-testid="text-footer-total">
                  ${total.toFixed(2)}
                </span>
              </div>
              
              {/* Checkout Button - Extra large and prominent */}
              <Button
                className="w-full h-14 sm:h-16 text-base sm:text-lg font-semibold"
                disabled={!canCheckout}
                onClick={() => setShowPaymentModal(true)}
                data-testid="button-checkout-footer"
              >
                {canCheckout
                  ? `Complete Payment - $${total.toFixed(2)}`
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
                : "All Services"}
            </DialogTitle>
            {preSelectedStaff && (
              <p className="text-sm text-muted-foreground mt-1">
                Services will be auto-assigned to {preSelectedStaff.name}
              </p>
            )}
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

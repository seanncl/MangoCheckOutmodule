import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ClientSelector, { Client } from "./ClientSelector";
import ServiceGrid, { Service } from "./ServiceGrid";
import ServiceList, { TicketService, StaffMember } from "./ServiceList";
import ServiceListGrouped from "./ServiceListGrouped";
import CheckoutSummary from "./CheckoutSummary";
import PaymentModal from "./PaymentModal";
import QuickServices from "./QuickServices";
import QuickActions from "./QuickActions";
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

export default function TicketPanel({
  isOpen,
  onClose,
  staffMembers,
}: TicketPanelProps) {
  const [mode, setMode] = useState<PanelMode>("dock");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [services, setServices] = useState<TicketService[]>([]);
  const [showServiceGrid, setShowServiceGrid] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [hasDiscount, setHasDiscount] = useState(false);
  const [preSelectedStaff, setPreSelectedStaff] = useState<{
    id: string;
    name: string;
  } | null>(null);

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

  const handleAddService = (service: Service) => {
    const ticketService: TicketService = {
      id: Math.random().toString(),
      serviceId: service.id,
      serviceName: service.name,
      price: service.price,
      duration: service.duration,
      status: "not_started",
      staffId: preSelectedStaff?.id,
      staffName: preSelectedStaff?.name,
    };
    setServices([...services, ticketService]);
    setShowServiceGrid(false);
    setPreSelectedStaff(null);
  };

  const handleAddServiceToStaff = (staffId: string, staffName: string) => {
    setPreSelectedStaff({ id: staffId, name: staffName });
    setShowServiceGrid(true);
    console.log("Adding service to staff:", staffName);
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
    setHasDiscount(false);
    setShowServiceGrid(false);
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
          mode === "dock" ? "w-[480px]" : "w-full"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b bg-card">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-panel"
            >
              <X className="h-5 w-5" />
            </Button>
            <div>
              <h2 className="font-semibold text-lg">New Ticket</h2>
              <p className="text-xs text-muted-foreground">
                #{Math.random().toString(36).substr(2, 9).toUpperCase()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              data-testid="button-clear"
            >
              Clear
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMode(mode === "dock" ? "full" : "dock")}
              data-testid="button-toggle-mode"
            >
              {mode === "dock" ? (
                <Maximize2 className="h-4 w-4" />
              ) : (
                <Minimize2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div
            className={`${
              mode === "full"
                ? "grid grid-cols-[1fr_380px] gap-6 p-6"
                : "flex flex-col"
            }`}
          >
            <div className={mode === "dock" ? "p-6 space-y-6" : "space-y-6"}>
              <section>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Client</h3>
                      {clientStatus.complete ? (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                          <span className="text-sm text-muted-foreground">
                            {clientStatus.label}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <AlertCircle className="h-3.5 w-3.5 text-yellow-600 dark:text-yellow-400" />
                          <span className="text-sm text-muted-foreground">
                            {clientStatus.label}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <ClientSelector
                  selectedClient={selectedClient}
                  onSelectClient={setSelectedClient}
                  onCreateClient={handleCreateClient}
                />
              </section>

              <Separator />

              <section>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <Scissors className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Services</h3>
                      {servicesStatus.complete ? (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                          <span className="text-sm text-muted-foreground">
                            {servicesStatus.label}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <AlertCircle className="h-3.5 w-3.5 text-yellow-600 dark:text-yellow-400" />
                          <span className="text-sm text-muted-foreground">
                            {servicesStatus.label}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {services.length > 0 && (
                      <QuickActions
                        services={services}
                        staffMembers={staffMembers}
                        onBulkUpdate={handleBulkUpdate}
                        onAssignAllToStaff={handleAssignAllToStaff}
                      />
                    )}
                    {!showServiceGrid && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => setShowServiceGrid(true)}
                        data-testid="button-browse-services"
                      >
                        <Search className="h-4 w-4" />
                        Browse All
                      </Button>
                    )}
                  </div>
                </div>

                {services.length > 0 && (
                  <div className="mb-4">
                    <ServiceListGrouped
                      services={services}
                      staffMembers={staffMembers}
                      onUpdateService={handleUpdateService}
                      onRemoveService={handleRemoveService}
                      onAddServiceToStaff={handleAddServiceToStaff}
                    />
                  </div>
                )}

                <QuickServices onAddService={handleAddService} />

                {showServiceGrid && (
                  <div className="mt-4 p-4 bg-muted/30 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-sm">
                          {preSelectedStaff
                            ? `Add Service to ${preSelectedStaff.name}`
                            : "All Services"}
                        </h4>
                        {preSelectedStaff && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Will be automatically assigned to {preSelectedStaff.name}
                          </p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setShowServiceGrid(false);
                          setPreSelectedStaff(null);
                        }}
                        data-testid="button-hide-services"
                      >
                        Hide
                      </Button>
                    </div>
                    <ServiceGrid onAddService={handleAddService} />
                  </div>
                )}
              </section>
            </div>

            {mode === "full" && (
              <div className="sticky top-0 h-fit">
                <CheckoutSummary
                  subtotal={subtotal}
                  tax={tax}
                  discount={discount}
                  total={total}
                  onApplyDiscount={handleApplyDiscount}
                  onRemoveDiscount={handleRemoveDiscount}
                  onCheckout={() => setShowPaymentModal(true)}
                  hasDiscount={hasDiscount}
                />
              </div>
            )}
          </div>
        </div>

        {mode === "dock" && (
          <div className="border-t p-4 bg-card space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="font-bold text-lg" data-testid="text-footer-total">
                ${total.toFixed(2)}
              </span>
            </div>
            <Button
              className="w-full h-12 text-base"
              disabled={!canCheckout}
              onClick={() => setShowPaymentModal(true)}
              data-testid="button-checkout-footer"
            >
              {canCheckout
                ? `Complete - $${total.toFixed(2)}`
                : "Add services to continue"}
            </Button>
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
    </>
  );
}

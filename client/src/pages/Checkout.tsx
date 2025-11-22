import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import ClientSelector, { Client } from "@/components/ClientSelector";
import ServiceGrid, { Service } from "@/components/ServiceGrid";
import ServiceList, { TicketService, StaffMember } from "@/components/ServiceList";
import CheckoutSummary from "@/components/CheckoutSummary";
import PaymentModal from "@/components/PaymentModal";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const MOCK_STAFF: StaffMember[] = [
  { id: "staff1", name: "Sarah Johnson", available: true },
  { id: "staff2", name: "Mike Chen", available: true },
  { id: "staff3", name: "Emily Davis", available: false },
  { id: "staff4", name: "Tom Wilson", available: true },
  { id: "staff5", name: "Lisa Martinez", available: true },
];

export default function Checkout() {
  const { toast } = useToast();
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [services, setServices] = useState<TicketService[]>([]);
  const [showServiceGrid, setShowServiceGrid] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [hasDiscount, setHasDiscount] = useState(false);
  const [discountData, setDiscountData] = useState<any>(null);

  const handleCreateClient = (newClient: Partial<Client>) => {
    const client: Client = {
      id: Math.random().toString(),
      firstName: newClient.firstName || "",
      lastName: newClient.lastName || "",
      phone: newClient.phone || "",
      email: newClient.email,
    };
    setSelectedClient(client);
    console.log("Client created:", client);
  };

  const handleAddServices = (newServices: Service[], staffId?: string, staffName?: string) => {
    const ticketServices: TicketService[] = newServices.map(service => ({
      id: Math.random().toString(),
      serviceId: service.id,
      serviceName: service.name,
      price: service.price,
      duration: service.duration,
      status: "not_started",
      staffId: staffId,
      staffName: staffName,
    }));
    setServices([...services, ...ticketServices]);
    setShowServiceGrid(false);
    console.log("Services added to ticket:", ticketServices);
  };

  const handleUpdateService = (
    serviceId: string,
    updates: Partial<TicketService>
  ) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...updates } : s))
    );
    console.log("Service updated:", serviceId, updates);
  };

  const handleRemoveService = (serviceId: string) => {
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
    console.log("Service removed:", serviceId);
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
    setDiscountData(data);
    console.log("Discount applied:", data);
  };

  const handleRemoveDiscount = () => {
    setDiscount(0);
    setHasDiscount(false);
    setDiscountData(null);
    console.log("Discount removed");
  };

  const handleCheckout = () => {
    if (services.length > 0 && total > 0) {
      setShowPaymentModal(true);
      console.log("Proceeding to payment");
    }
  };

  const handleCompletePayment = (payment: any) => {
    console.log("Payment completed successfully:", {
      client: selectedClient,
      services,
      total,
      payment,
    });
    setShowPaymentModal(false);
    
    toast({
      title: "Checkout Complete!",
      description: `Successfully processed payment of $${total.toFixed(2)}`,
      duration: 3000,
    });
    
    // Reset form after brief delay to let user see the toast
    setTimeout(() => {
      setSelectedClient(null);
      setServices([]);
      setDiscount(0);
      setHasDiscount(false);
      setDiscountData(null);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Mango POS</h1>
              <p className="text-sm text-muted-foreground">Create Checkout</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={() => console.log("Save for later")}
                data-testid="button-header-save"
              >
                Save for Later
              </Button>
              <Button
                variant="ghost"
                onClick={() => console.log("Discard")}
                data-testid="button-header-discard"
              >
                Discard
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          <div className="space-y-6">
            <section>
              <h2 className="text-lg font-semibold mb-3">Client</h2>
              <ClientSelector
                selectedClient={selectedClient}
                onSelectClient={setSelectedClient}
                onCreateClient={handleCreateClient}
              />
            </section>

            <Separator />

            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold">Services</h2>
                <Button
                  onClick={() => setShowServiceGrid(true)}
                  className="gap-2"
                  data-testid="button-add-service"
                >
                  <Plus className="h-4 w-4" />
                  Add Service
                </Button>
              </div>
              {services.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground mb-4">
                    No services added yet
                  </p>
                  <Button
                    onClick={() => setShowServiceGrid(true)}
                    data-testid="button-add-first-service"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Service
                  </Button>
                </div>
              ) : (
                <ServiceList
                  services={services}
                  staffMembers={MOCK_STAFF}
                  onUpdateService={handleUpdateService}
                  onRemoveService={handleRemoveService}
                />
              )}
            </section>
          </div>

          <aside>
            <CheckoutSummary
              subtotal={subtotal}
              tax={tax}
              discount={discount}
              total={total}
              onApplyDiscount={handleApplyDiscount}
              onRemoveDiscount={handleRemoveDiscount}
              onCheckout={handleCheckout}
              hasDiscount={hasDiscount}
            />
          </aside>
        </div>
      </div>

      <Dialog open={showServiceGrid} onOpenChange={setShowServiceGrid}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Add Service</DialogTitle>
          </DialogHeader>
          <ServiceGrid onAddServices={handleAddServices} />
        </DialogContent>
      </Dialog>

      <PaymentModal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        total={total}
        onComplete={handleCompletePayment}
        staffMembers={MOCK_STAFF.map((s) => ({ id: s.id, name: s.name }))}
      />
    </div>
  );
}

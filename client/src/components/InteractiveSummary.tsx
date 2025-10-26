import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { UserPlus } from "lucide-react";
import { TicketService } from "./ServiceList";
import ClientSelector, { Client } from "./ClientSelector";
import { StaffMember } from "./ServiceGrid";
import StaffGroup from "./StaffGroup";

interface InteractiveSummaryProps {
  selectedClient: Client | null;
  services: TicketService[];
  staffMembers: StaffMember[];
  subtotal: number;
  tax: number;
  total: number;
  onCheckout: () => void;
  onSelectClient: (client: Client | null) => void;
  onCreateClient: (client: Partial<Client>) => void;
  onUpdateService: (serviceId: string, updates: Partial<TicketService>) => void;
  onRemoveService: (serviceId: string) => void;
  onReassignStaff?: (serviceId: string) => void;
  onAddServiceToStaff?: (staffId: string, staffName: string) => void;
}

export default function InteractiveSummary({
  selectedClient,
  services,
  staffMembers,
  subtotal,
  tax,
  total,
  onCheckout,
  onSelectClient,
  onCreateClient,
  onUpdateService,
  onRemoveService,
  onReassignStaff,
  onAddServiceToStaff,
}: InteractiveSummaryProps) {
  const [showClientSelector, setShowClientSelector] = useState(false);

  // Group services by staff member
  const groupedServices = useMemo(() => {
    const groups = new Map<string | null, TicketService[]>();

    services.forEach((service) => {
      const key = service.staffId || null;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(service);
    });

    return groups;
  }, [services]);

  // Sort groups: assigned staff first (alphabetically), then unassigned
  const sortedGroups = useMemo(() => {
    const entries = Array.from(groupedServices.entries());
    return entries.sort((a, b) => {
      const [keyA, servicesA] = a;
      const [keyB, servicesB] = b;

      // Unassigned goes last
      if (keyA === null) return 1;
      if (keyB === null) return -1;

      // Sort assigned by staff name - resolve from staffMembers if needed
      const nameA = servicesA[0]?.staffName || staffMembers.find(s => s.id === keyA)?.name || "";
      const nameB = servicesB[0]?.staffName || staffMembers.find(s => s.id === keyB)?.name || "";
      return nameA.localeCompare(nameB);
    });
  }, [groupedServices, staffMembers]);

  const handleAddServiceToStaff = (staffId: string | null, staffName: string | null) => {
    if (onAddServiceToStaff) {
      // Pass actual staff context - for assigned staff (pre-select them)
      // For unassigned, pass empty to indicate no pre-selection
      if (staffId) {
        // Ensure we have staff name by looking up in staffMembers if needed
        const resolvedStaffName = staffName || staffMembers.find(s => s.id === staffId)?.name || "";
        if (resolvedStaffName) {
          onAddServiceToStaff(staffId, resolvedStaffName);
        } else {
          // Fallback if name not found
          onAddServiceToStaff("", "");
        }
      } else {
        // Unassigned - switch to services tab without pre-selection
        onAddServiceToStaff("", "");
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Client Section */}
      <div className="mb-4">
        {!selectedClient && !showClientSelector ? (
          <Card
            className="p-4 hover-elevate active-elevate-2 cursor-pointer"
            onClick={() => setShowClientSelector(true)}
            data-testid="card-add-client"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-base">Add client</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Leave empty for walk-ins
                </p>
              </div>
              <UserPlus className="h-5 w-5 text-muted-foreground" />
            </div>
          </Card>
        ) : (
          <ClientSelector
            selectedClient={selectedClient}
            onSelectClient={(client) => {
              onSelectClient(client);
              setShowClientSelector(false);
            }}
            onCreateClient={(newClient) => {
              onCreateClient(newClient);
              setShowClientSelector(false);
            }}
            inDialog={true}
          />
        )}
      </div>

      {/* Services Section - Grouped by Staff */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-3">
        {services.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">No services added yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Click services to add them to the ticket
            </p>
          </Card>
        ) : (
          <>
            {sortedGroups.map(([staffId, staffServices]) => {
              // Resolve staff name from services or lookup in staffMembers
              const staffName = staffId
                ? staffServices[0]?.staffName || staffMembers.find(s => s.id === staffId)?.name || null
                : null;
              return (
                <StaffGroup
                  key={staffId || "unassigned"}
                  staffId={staffId}
                  staffName={staffName}
                  services={staffServices}
                  onUpdateService={onUpdateService}
                  onRemoveService={onRemoveService}
                  onReassignStaff={onReassignStaff || (() => {})}
                  onAddServiceToStaff={() =>
                    handleAddServiceToStaff(staffId, staffName)
                  }
                />
              );
            })}
          </>
        )}
      </div>

      {/* Totals Section */}
      <div className="border-t pt-4">
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium" data-testid="text-subtotal">
              ${subtotal.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax</span>
            <span className="font-medium" data-testid="text-tax">
              ${tax.toFixed(2)}
            </span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="font-semibold text-base">Total</span>
            <span className="font-bold text-lg" data-testid="text-total">
              ${total.toFixed(2)}
            </span>
          </div>
        </div>

        <Button
          className="w-full h-11 text-base font-semibold"
          onClick={onCheckout}
          disabled={services.length === 0}
          data-testid="button-checkout"
        >
          Continue to Payment
        </Button>
      </div>
    </div>
  );
}
